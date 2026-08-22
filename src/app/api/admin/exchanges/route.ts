import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { logAdminActivity, requireAdmin } from "@/lib/admin-auth";
import { bybitGet, decryptCredential as decryptBybitCredential, type StoredBybitConnection } from "@/lib/bybit";
import {
  binanceGet,
  binancePublicGet,
  decryptCredential,
  krakenPost,
  okxGet,
  type ExchangeProvider,
  type StoredExchangeConnection,
} from "@/lib/exchanges";

const PROVIDERS: ExchangeProvider[] = ["bybit", "binance", "okx", "kraken"];
const n = (value?: string | number) => {
  const parsed = Number(value || 0);
  return Number.isFinite(parsed) ? parsed : 0;
};

function providerName(provider: ExchangeProvider) {
  return provider === "bybit" ? "Bybit" : provider === "binance" ? "Binance" : provider === "okx" ? "OKX" : "Kraken";
}

type ParsedConnection = {
  provider: ExchangeProvider;
  userId: string;
  apiKey: string;
  apiSecret: string;
  passphrase: string;
  apiKeyHint: string;
  connectedAt?: string;
  lastSyncedAt?: string;
  tradeEnabled: boolean;
  withdrawalsEnabled: boolean;
};

async function parseConnection(row: { key: string; value: string; updatedAt: Date }): Promise<ParsedConnection | null> {
  try {
    if (row.key.startsWith("exchange_connection:")) {
      const [, providerRaw, userId] = row.key.split(":");
      if (!PROVIDERS.includes(providerRaw as ExchangeProvider) || !userId) return null;
      const provider = providerRaw as ExchangeProvider;
      const stored = JSON.parse(row.value) as StoredExchangeConnection;
      return {
        provider,
        userId,
        apiKey: decryptCredential(stored.apiKey),
        apiSecret: decryptCredential(stored.apiSecret),
        passphrase: stored.passphrase ? decryptCredential(stored.passphrase) : "",
        apiKeyHint: stored.apiKeyHint,
        connectedAt: stored.connectedAt,
        lastSyncedAt: stored.lastSyncedAt || row.updatedAt.toISOString(),
        tradeEnabled: Boolean(stored.tradeEnabled),
        withdrawalsEnabled: Boolean(stored.withdrawalsEnabled),
      };
    }

    if (row.key.startsWith("bybit_connection:")) {
      const userId = row.key.slice("bybit_connection:".length);
      if (!userId) return null;
      const stored = JSON.parse(row.value) as StoredBybitConnection;
      return {
        provider: "bybit",
        userId,
        apiKey: decryptBybitCredential(stored.apiKey),
        apiSecret: decryptBybitCredential(stored.apiSecret),
        passphrase: "",
        apiKeyHint: stored.apiKeyHint,
        connectedAt: stored.connectedAt,
        lastSyncedAt: stored.lastSyncedAt || row.updatedAt.toISOString(),
        tradeEnabled: Boolean(stored.tradeEnabled),
        withdrawalsEnabled: Boolean(stored.withdrawalsEnabled),
      };
    }
  } catch {
    return null;
  }

  return null;
}

async function syncConnection(connection: ParsedConnection) {
  if (connection.provider === "bybit") {
    const wallet = await bybitGet<{
      list?: Array<{
        totalEquity?: string;
        totalAvailableBalance?: string;
        totalPerpUPL?: string;
      }>;
    }>("/v5/account/wallet-balance", { accountType: "UNIFIED" }, connection.apiKey, connection.apiSecret);

    const overview = await bybitGet<{
      totalEquity?: string;
      list?: Array<{
        accountType?: string;
        totalEquity?: string;
        categories?: Array<{ category?: string; equity?: string }>;
      }>;
    }>("/v5/asset/asset-overview", { valuationCurrency: "USD" }, connection.apiKey, connection.apiSecret).catch(() => null);

    const account = wallet.list?.[0] || {};
    const copy = overview?.list
      ?.find((item) => item.accountType === "CopyTrading")
      ?.categories?.find((item) => item.category === "Copy Trading Classic");

    return {
      totalUsd: n(overview?.totalEquity) || n(account.totalEquity),
      availableUsd: n(account.totalAvailableBalance),
      copyTradingUsd: n(copy?.equity),
      unrealizedPnl: n(account.totalPerpUPL),
      valuation: "full" as const,
    };
  }

  if (connection.provider === "binance") {
    const account = await binanceGet<{
      balances?: Array<{ asset: string; free: string; locked: string }>;
    }>("/api/v3/account", {}, connection.apiKey, connection.apiSecret);
    const tickers = await binancePublicGet<Array<{ symbol: string; price: string }>>("/api/v3/ticker/price").catch(() => []);
    const prices = new Map(tickers.map((item) => [item.symbol, n(item.price)]));
    const stable = new Set(["USDT", "USDC", "FDUSD", "BUSD", "TUSD", "USD"]);
    const totalUsd = (account.balances || []).reduce((sum, asset) => {
      const amount = n(asset.free) + n(asset.locked);
      if (!amount) return sum;
      const usdValue = stable.has(asset.asset) ? amount : amount * (prices.get(`${asset.asset}USDT`) || 0);
      return sum + usdValue;
    }, 0);
    return { totalUsd, availableUsd: undefined, copyTradingUsd: undefined, unrealizedPnl: undefined, valuation: "estimated" as const };
  }

  if (connection.provider === "okx") {
    const data = await okxGet<Array<{
      totalEq?: string;
      availEq?: string;
      details?: Array<{ upl?: string }>;
    }>>("/api/v5/account/balance", {}, connection.apiKey, connection.apiSecret, connection.passphrase);
    const account = data[0] || {};
    return {
      totalUsd: n(account.totalEq),
      availableUsd: n(account.availEq),
      copyTradingUsd: undefined,
      unrealizedPnl: (account.details || []).reduce((sum, item) => sum + n(item.upl), 0),
      valuation: "full" as const,
    };
  }

  const balances = await krakenPost<Record<string, string>>("/0/private/Balance", {}, connection.apiKey, connection.apiSecret);
  const stable = new Set(["ZUSD", "USD", "USDT", "USDC", "ZUSDT", "ZUSDC"]);
  const totalUsd = Object.entries(balances).reduce((sum, [symbol, raw]) => sum + (stable.has(symbol) ? n(raw) : 0), 0);
  return { totalUsd, availableUsd: undefined, copyTradingUsd: undefined, unrealizedPnl: undefined, valuation: "partial" as const };
}

export async function GET(req: NextRequest) {
  const auth = await requireAdmin(req);
  if ("error" in auth && auth.error) return auth.error;

  const rows = await prisma.platformSetting.findMany({
    where: {
      OR: [
        { key: { startsWith: "exchange_connection:" } },
        { key: { startsWith: "bybit_connection:" } },
      ],
    },
    orderBy: { updatedAt: "desc" },
    take: 120,
  });

  const parsed = (await Promise.all(rows.map(parseConnection))).filter((item): item is ParsedConnection => Boolean(item));
  const unique = new Map<string, ParsedConnection>();
  for (const connection of parsed.reverse()) unique.set(`${connection.provider}:${connection.userId}`, connection);
  const connections = Array.from(unique.values()).reverse();

  const userIds = Array.from(new Set(connections.map((connection) => connection.userId)));
  const users = await prisma.user.findMany({
    where: { id: { in: userIds } },
    select: { id: true, fullName: true, email: true, username: true, balance: true, isActive: true },
  });
  const userMap = new Map(users.map((user) => [user.id, user]));

  const accounts = await Promise.all(
    connections.map(async (connection) => {
      const user = userMap.get(connection.userId);
      if (!user) return null;
      try {
        const synced = await syncConnection(connection);
        return {
          user,
          provider: connection.provider,
          apiKeyHint: connection.apiKeyHint,
          connectedAt: connection.connectedAt,
          lastSyncedAt: connection.lastSyncedAt,
          tradeEnabled: connection.tradeEnabled,
          withdrawalsEnabled: connection.withdrawalsEnabled,
          ...synced,
        };
      } catch (error) {
        return {
          user,
          provider: connection.provider,
          apiKeyHint: connection.apiKeyHint,
          connectedAt: connection.connectedAt,
          lastSyncedAt: connection.lastSyncedAt,
          tradeEnabled: connection.tradeEnabled,
          withdrawalsEnabled: connection.withdrawalsEnabled,
          syncError: error instanceof Error ? error.message : "Could not sync account",
          valuation: "unavailable" as const,
        };
      }
    })
  );

  return NextResponse.json(
    { accounts: accounts.filter(Boolean), syncedAt: new Date().toISOString() },
    { headers: { "Cache-Control": "no-store, max-age=0" } }
  );
}

export async function POST(req: NextRequest) {
  const auth = await requireAdmin(req);
  if ("error" in auth && auth.error) return auth.error;
  const { admin } = auth;

  let body: { userId?: string; provider?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const provider = body.provider as ExchangeProvider;
  if (!body.userId || !PROVIDERS.includes(provider)) {
    return NextResponse.json({ error: "User and exchange are required" }, { status: 400 });
  }

  const user = await prisma.user.findUnique({ where: { id: body.userId }, select: { id: true, fullName: true, email: true } });
  if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

  const connected = await prisma.platformSetting.findFirst({
    where: {
      OR: [
        { key: `exchange_connection:${provider}:${user.id}` },
        ...(provider === "bybit" ? [{ key: `bybit_connection:${user.id}` }] : []),
      ],
    },
    select: { id: true },
  });
  if (!connected) return NextResponse.json({ error: "That exchange is not connected for this user" }, { status: 400 });

  const subject = `Withdrawal assistance · ${providerName(provider)}`;
  let ticket = await prisma.supportTicket.findFirst({
    where: { userId: user.id, subject, status: { in: ["open", "assigned"] } },
    orderBy: { updatedAt: "desc" },
  });

  if (!ticket) {
    ticket = await prisma.supportTicket.create({
      data: {
        userId: user.id,
        subject,
        status: "open",
        priority: "high",
      },
    });
  }

  await prisma.chatMessage.create({
    data: {
      ticketId: ticket.id,
      sender: "agent",
      isAi: false,
      content: `Withdrawal assistance was opened for your ${providerName(provider)} account. Please reply with the asset, amount, destination, and the exact withdrawal problem you are seeing. For your security, TrustPoint cannot bypass your exchange's withdrawal authorization.`,
    },
  });

  await logAdminActivity(admin.id, "EXCHANGE_WITHDRAWAL_ASSIST", `${user.email} · ${providerName(provider)} · ticket ${ticket.id}`);

  return NextResponse.json({ success: true, ticketId: ticket.id });
}
