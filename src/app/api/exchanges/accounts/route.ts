import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/user-auth";
import { bybitGet } from "@/lib/bybit";
import {
  binanceGet,
  binancePublicGet,
  decryptCredential,
  exchangeConnectionKey,
  krakenPost,
  okxGet,
  type ExchangeProvider,
  type StoredExchangeConnection,
} from "@/lib/exchanges";

const PROVIDERS: ExchangeProvider[] = ["bybit", "binance", "okx", "kraken"];
const n = (value?: string | number) => { const x = Number(value || 0); return Number.isFinite(x) ? x : 0; };

async function loadStored(provider: ExchangeProvider, userId: string) {
  const key = exchangeConnectionKey(provider, userId);
  const row = await prisma.platformSetting.findUnique({ where: { key } });
  if (!row) return null;
  const stored = JSON.parse(row.value) as StoredExchangeConnection;
  return { key, row, stored, apiKey: decryptCredential(stored.apiKey), apiSecret: decryptCredential(stored.apiSecret), passphrase: stored.passphrase ? decryptCredential(stored.passphrase) : "" };
}

async function syncBybit(userId: string) {
  const c = await loadStored("bybit", userId); if (!c) return { provider: "bybit", connected: false };
  const wallet = await bybitGet<{ list?: Array<{ totalEquity?: string; totalAvailableBalance?: string; totalPerpUPL?: string; coin?: Array<{ coin?: string; walletBalance?: string; equity?: string; usdValue?: string }> }> }>("/v5/account/wallet-balance", { accountType: "UNIFIED" }, c.apiKey, c.apiSecret);
  const overview = await bybitGet<{ list?: Array<{ accountType?: string; totalEquity?: string; categories?: Array<{ category?: string; equity?: string }> }> }>("/v5/asset/asset-overview", { valuationCurrency: "USD" }, c.apiKey, c.apiSecret).catch(() => null);
  const account = wallet.list?.[0] || {};
  const copy = overview?.list?.find((x) => x.accountType === "CopyTrading")?.categories?.find((x) => x.category === "Copy Trading Classic");
  const assets = (account.coin || []).map((x) => ({ symbol: x.coin || "", amount: n(x.walletBalance), equity: n(x.equity), usdValue: n(x.usdValue) })).filter((x) => x.symbol && (x.amount || x.usdValue));
  return { provider: "bybit", connected: true, apiKeyHint: c.stored.apiKeyHint, totalUsd: n(account.totalEquity), availableUsd: n(account.totalAvailableBalance), unrealizedPnl: n(account.totalPerpUPL), copyTradingUsd: n(copy?.equity), assets, valuation: "full" };
}

async function syncBinance(userId: string) {
  const c = await loadStored("binance", userId); if (!c) return { provider: "binance", connected: false };
  const account = await binanceGet<{ balances?: Array<{ asset: string; free: string; locked: string }> }>("/api/v3/account", {}, c.apiKey, c.apiSecret);
  const tickers = await binancePublicGet<Array<{ symbol: string; price: string }>>("/api/v3/ticker/price").catch(() => []);
  const prices = new Map(tickers.map((x) => [x.symbol, n(x.price)]));
  const stable = new Set(["USDT", "USDC", "FDUSD", "BUSD", "TUSD", "USD"]);
  const assets = (account.balances || []).map((x) => {
    const amount = n(x.free) + n(x.locked);
    let usdValue = stable.has(x.asset) ? amount : amount * (prices.get(`${x.asset}USDT`) || 0);
    return { symbol: x.asset, amount, equity: amount, usdValue };
  }).filter((x) => x.amount > 0).sort((a, b) => b.usdValue - a.usdValue);
  return { provider: "binance", connected: true, apiKeyHint: c.stored.apiKeyHint, totalUsd: assets.reduce((s, x) => s + x.usdValue, 0), assets, valuation: "estimated" };
}

async function syncOkx(userId: string) {
  const c = await loadStored("okx", userId); if (!c) return { provider: "okx", connected: false };
  const data = await okxGet<Array<{ totalEq?: string; details?: Array<{ ccy?: string; cashBal?: string; eq?: string; eqUsd?: string; upl?: string }> }>>("/api/v5/account/balance", {}, c.apiKey, c.apiSecret, c.passphrase);
  const account = data[0] || {};
  const assets = (account.details || []).map((x) => ({ symbol: x.ccy || "", amount: n(x.cashBal), equity: n(x.eq), usdValue: n(x.eqUsd), unrealizedPnl: n(x.upl) })).filter((x) => x.symbol && (x.amount || x.usdValue)).sort((a, b) => b.usdValue - a.usdValue);
  return { provider: "okx", connected: true, apiKeyHint: c.stored.apiKeyHint, totalUsd: n(account.totalEq), unrealizedPnl: assets.reduce((s, x) => s + (x.unrealizedPnl || 0), 0), assets, valuation: "full" };
}

async function syncKraken(userId: string) {
  const c = await loadStored("kraken", userId); if (!c) return { provider: "kraken", connected: false };
  const balances = await krakenPost<Record<string, string>>("/0/private/Balance", {}, c.apiKey, c.apiSecret);
  const stableCodes = new Set(["ZUSD", "USD", "USDT", "USDC", "ZUSDT", "ZUSDC"]);
  const assets = Object.entries(balances).map(([symbol, raw]) => { const amount = n(raw); return { symbol, amount, equity: amount, usdValue: stableCodes.has(symbol) ? amount : 0 }; }).filter((x) => x.amount > 0).sort((a, b) => b.usdValue - a.usdValue);
  return { provider: "kraken", connected: true, apiKeyHint: c.stored.apiKeyHint, totalUsd: assets.reduce((s, x) => s + x.usdValue, 0), assets, valuation: "partial" };
}

export async function GET(req: NextRequest) {
  const auth = await requireUser(req);
  if ("error" in auth && auth.error) return auth.error;
  const results = await Promise.all(PROVIDERS.map(async (provider) => {
    try {
      const data = provider === "bybit" ? await syncBybit(auth.user.id) : provider === "binance" ? await syncBinance(auth.user.id) : provider === "okx" ? await syncOkx(auth.user.id) : await syncKraken(auth.user.id);
      if (data.connected) {
        const key = exchangeConnectionKey(provider, auth.user.id);
        const row = await prisma.platformSetting.findUnique({ where: { key } });
        if (row) { const stored = JSON.parse(row.value) as StoredExchangeConnection; stored.lastSyncedAt = new Date().toISOString(); await prisma.platformSetting.update({ where: { key }, data: { value: JSON.stringify(stored) } }); }
      }
      return data;
    } catch (error) {
      return { provider, connected: true, syncError: error instanceof Error ? error.message : "Sync failed" };
    }
  }));
  return NextResponse.json({ accounts: results, syncedAt: new Date().toISOString() }, { headers: { "Cache-Control": "no-store, max-age=0" } });
}
