import { randomUUID } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/user-auth";
import { bybitPost } from "@/lib/bybit";
import {
  binancePost,
  binancePublicGet,
  decryptCredential,
  exchangeConnectionKey,
  type ExchangeProvider,
  type StoredExchangeConnection,
} from "@/lib/exchanges";

const AUTO_PROVIDERS: ExchangeProvider[] = ["bybit", "binance"];
const STABLES = new Set(["USDT", "USDC", "USD", "FDUSD", "TUSD"]);

function isAutoProvider(value: unknown): value is "bybit" | "binance" {
  return typeof value === "string" && AUTO_PROVIDERS.includes(value as ExchangeProvider);
}

function chainCode(provider: "bybit" | "binance", network?: string | null) {
  const normalized = (network || "").toLowerCase();
  if (normalized.includes("trc20") || normalized.includes("tron")) return "TRX";
  if (normalized.includes("erc20") || normalized.includes("ethereum")) return "ETH";
  if (normalized.includes("solana")) return "SOL";
  if (normalized.includes("bitcoin")) return "BTC";
  if (normalized.includes("bep20") || normalized.includes("bsc")) return provider === "binance" ? "BSC" : "BSC";
  return "";
}

async function usdPrice(provider: "bybit" | "binance", symbol: string) {
  if (STABLES.has(symbol)) return 1;
  const pair = `${symbol}USDT`;

  if (provider === "binance") {
    const ticker = await binancePublicGet<{ price?: string }>(`/api/v3/ticker/price?symbol=${encodeURIComponent(pair)}`);
    const value = Number(ticker.price || 0);
    if (!Number.isFinite(value) || value <= 0) throw new Error(`Could not value ${symbol} in USD`);
    return value;
  }

  const response = await fetch(
    `https://api.bybit.com/v5/market/tickers?category=spot&symbol=${encodeURIComponent(pair)}`,
    { cache: "no-store" }
  );
  const body = (await response.json()) as {
    retCode?: number;
    retMsg?: string;
    result?: { list?: Array<{ lastPrice?: string }> };
  };
  const value = Number(body.result?.list?.[0]?.lastPrice || 0);
  if (!response.ok || body.retCode !== 0 || !Number.isFinite(value) || value <= 0) {
    throw new Error(body.retMsg || `Could not value ${symbol} in USD`);
  }
  return value;
}

export async function GET(req: NextRequest) {
  const auth = await requireUser(req);
  if ("error" in auth && auth.error) return auth.error;

  const methods = await prisma.depositMethod.findMany({
    where: {
      isEnabled: true,
      walletAddress: { not: null },
      NOT: { slug: "paypal" },
    },
    orderBy: [{ isRecommended: "desc" }, { sortOrder: "asc" }],
    select: {
      id: true,
      name: true,
      slug: true,
      network: true,
      symbol: true,
      walletAddress: true,
      minDeposit: true,
      confirmationTime: true,
      isRecommended: true,
    },
  });

  const connections = await Promise.all(
    AUTO_PROVIDERS.map(async (provider) => {
      const row = await prisma.platformSetting.findUnique({
        where: { key: exchangeConnectionKey(provider, auth.user.id) },
        select: { value: true },
      });
      if (!row) return { provider, connected: false, transfersEnabled: false };
      try {
        const stored = JSON.parse(row.value) as StoredExchangeConnection;
        return {
          provider,
          connected: true,
          transfersEnabled: Boolean(stored.withdrawalsEnabled),
          apiKeyHint: stored.apiKeyHint,
        };
      } catch {
        return { provider, connected: false, transfersEnabled: false };
      }
    })
  );

  return NextResponse.json({ methods, connections });
}

export async function POST(req: NextRequest) {
  const auth = await requireUser(req);
  if ("error" in auth && auth.error) return auth.error;

  let body: {
    provider?: unknown;
    methodId?: string;
    amount?: number;
    confirmation?: string;
  };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  if (!isAutoProvider(body.provider)) {
    return NextResponse.json({ error: "In-app transfer currently supports Bybit and Binance" }, { status: 400 });
  }
  if (body.confirmation !== "TRANSFER_TO_TRUSTPOINT") {
    return NextResponse.json({ error: "Transfer confirmation is required" }, { status: 400 });
  }

  const assetAmount = Number(body.amount);
  if (!Number.isFinite(assetAmount) || assetAmount <= 0) {
    return NextResponse.json({ error: "Enter a valid transfer amount" }, { status: 400 });
  }

  const method = await prisma.depositMethod.findFirst({
    where: {
      id: body.methodId || "",
      isEnabled: true,
      walletAddress: { not: null },
      NOT: { slug: "paypal" },
    },
  });
  if (!method?.walletAddress) {
    return NextResponse.json({ error: "TrustPoint deposit method is unavailable" }, { status: 404 });
  }

  const network = chainCode(body.provider, method.network);
  if (!network) {
    return NextResponse.json({ error: `Automatic transfer does not support the ${method.network || "selected"} network yet` }, { status: 400 });
  }

  let price: number;
  try {
    price = await usdPrice(body.provider, method.symbol);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not calculate deposit value";
    return NextResponse.json({ error: message }, { status: 400 });
  }
  const usdAmount = assetAmount * price;
  if (usdAmount < method.minDeposit) {
    return NextResponse.json(
      { error: `Minimum deposit for ${method.name} is $${method.minDeposit}` },
      { status: 400 }
    );
  }

  const row = await prisma.platformSetting.findUnique({
    where: { key: exchangeConnectionKey(body.provider, auth.user.id) },
  });
  if (!row) {
    return NextResponse.json({ error: `Connect ${body.provider === "bybit" ? "Bybit" : "Binance"} first` }, { status: 400 });
  }

  let stored: StoredExchangeConnection;
  try {
    stored = JSON.parse(row.value) as StoredExchangeConnection;
  } catch {
    return NextResponse.json({ error: "Exchange connection is invalid. Reconnect it first." }, { status: 400 });
  }
  if (!stored.withdrawalsEnabled) {
    return NextResponse.json(
      { error: "Transfer to TrustPoint is not enabled for this exchange connection. Replace the key and enable the transfer option." },
      { status: 400 }
    );
  }

  const transferId = randomUUID().replace(/-/g, "").slice(0, 32);
  const deposit = await prisma.deposit.create({
    data: {
      userId: auth.user.id,
      methodId: method.id,
      amount: Number(usdAmount.toFixed(2)),
      txid: `TRANSFER:${transferId}`,
      walletAddressUsed: method.walletAddress,
      status: "confirming",
      adminNote: `${body.provider.toUpperCase()} in-app transfer requested: ${assetAmount} ${method.symbol} via ${method.network || network}.`,
    },
  });

  try {
    const apiKey = decryptCredential(stored.apiKey);
    const apiSecret = decryptCredential(stored.apiSecret);
    let providerWithdrawalId = "";

    if (body.provider === "bybit") {
      const result = await bybitPost<{ id?: string }>(
        "/v5/asset/withdraw/create",
        {
          coin: method.symbol,
          chain: network,
          address: method.walletAddress,
          amount: String(assetAmount),
          timestamp: Date.now(),
          forceChain: 1,
          accountType: "UTA",
          feeType: 0,
        },
        apiKey,
        apiSecret
      );
      providerWithdrawalId = result.id || transferId;
    } else {
      const result = await binancePost<{ id?: string }>(
        "/sapi/v1/capital/withdraw/apply",
        {
          coin: method.symbol,
          address: method.walletAddress,
          amount: assetAmount,
          network,
          withdrawOrderId: transferId,
          walletType: 0,
        },
        apiKey,
        apiSecret
      );
      providerWithdrawalId = result.id || transferId;
    }

    const updated = await prisma.deposit.update({
      where: { id: deposit.id },
      data: {
        txid: `${body.provider.toUpperCase()}:${providerWithdrawalId}`,
        adminNote: `${body.provider.toUpperCase()} withdrawal submitted from the user's connected account: ${assetAmount} ${method.symbol} via ${method.network || network}. Provider withdrawal ID: ${providerWithdrawalId}. Requested USD value at initiation: $${usdAmount.toFixed(2)}. Verify amount received before completing the deposit.`,
      },
      include: { method: { select: { name: true, symbol: true, network: true } } },
    });

    return NextResponse.json(
      {
        success: true,
        transfer: {
          depositId: updated.id,
          provider: body.provider,
          providerWithdrawalId,
          assetAmount,
          symbol: method.symbol,
          network: method.network,
          destination: method.walletAddress,
          estimatedUsd: usdAmount,
          status: updated.status,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Exchange transfer failed";
    await prisma.deposit.update({
      where: { id: deposit.id },
      data: {
        status: "failed",
        adminNote: `${body.provider.toUpperCase()} in-app transfer failed before submission/completion: ${message}`,
      },
    });
    return NextResponse.json({ error: `${body.provider.toUpperCase()} transfer failed: ${message}` }, { status: 400 });
  }
}
