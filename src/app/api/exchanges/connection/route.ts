import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/user-auth";
import { bybitGet } from "@/lib/bybit";
import {
  binanceGet,
  exchangeConnectionKey,
  encryptCredential,
  krakenPost,
  maskApiKey,
  okxGet,
  type ExchangeProvider,
  type StoredExchangeConnection,
} from "@/lib/exchanges";

const PROVIDERS: ExchangeProvider[] = ["bybit", "binance", "okx", "kraken"];

function isProvider(value: unknown): value is ExchangeProvider {
  return typeof value === "string" && PROVIDERS.includes(value as ExchangeProvider);
}

export async function GET(req: NextRequest) {
  const auth = await requireUser(req);
  if ("error" in auth && auth.error) return auth.error;
  const keys = PROVIDERS.map((provider) => exchangeConnectionKey(provider, auth.user.id));
  const rows = await prisma.platformSetting.findMany({ where: { key: { in: keys } } });
  const byKey = new Map(rows.map((row) => [row.key, row]));
  const connections = PROVIDERS.map((provider) => {
    const row = byKey.get(exchangeConnectionKey(provider, auth.user.id));
    if (!row) return { provider, connected: false };
    try {
      const stored = JSON.parse(row.value) as StoredExchangeConnection;
      return {
        provider,
        connected: true,
        apiKeyHint: stored.apiKeyHint,
        connectedAt: stored.connectedAt,
        lastSyncedAt: stored.lastSyncedAt || row.updatedAt.toISOString(),
        readOnly: true,
      };
    } catch {
      return { provider, connected: false };
    }
  });
  return NextResponse.json({ connections });
}

export async function POST(req: NextRequest) {
  const auth = await requireUser(req);
  if ("error" in auth && auth.error) return auth.error;
  let body: { provider?: unknown; apiKey?: string; apiSecret?: string; passphrase?: string };
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Invalid request" }, { status: 400 }); }
  if (!isProvider(body.provider)) return NextResponse.json({ error: "Unsupported exchange" }, { status: 400 });
  const provider = body.provider;
  const apiKey = body.apiKey?.trim() || "";
  const apiSecret = body.apiSecret?.trim() || "";
  const passphrase = body.passphrase?.trim() || "";
  if (apiKey.length < 6 || apiSecret.length < 6) return NextResponse.json({ error: "Enter a valid API key and secret" }, { status: 400 });
  if (provider === "okx" && passphrase.length < 1) return NextResponse.json({ error: "OKX requires the API passphrase" }, { status: 400 });

  try {
    if (provider === "bybit") {
      const info = await bybitGet<{ readOnly: number }>("/v5/user/query-api", {}, apiKey, apiSecret);
      if (Number(info.readOnly) !== 1) throw new Error("TrustPoint only accepts a Read-Only Bybit API key");
      await bybitGet("/v5/account/wallet-balance", { accountType: "UNIFIED" }, apiKey, apiSecret);
    }

    if (provider === "binance") {
      const permissions = await binanceGet<{
        enableReading?: boolean; enableWithdrawals?: boolean; enableSpotAndMarginTrading?: boolean;
        enableFutures?: boolean; enableMargin?: boolean; enableVanillaOptions?: boolean;
        enableInternalTransfer?: boolean; permitsUniversalTransfer?: boolean;
      }>("/sapi/v1/account/apiRestrictions", {}, apiKey, apiSecret);
      if (!permissions.enableReading) throw new Error("Binance API reading permission is required");
      const unsafe = permissions.enableWithdrawals || permissions.enableSpotAndMarginTrading || permissions.enableFutures || permissions.enableMargin || permissions.enableVanillaOptions || permissions.enableInternalTransfer || permissions.permitsUniversalTransfer;
      if (unsafe) throw new Error("For safety, create a Binance key with reading only and disable trading, transfers and withdrawals");
      await binanceGet("/api/v3/account", {}, apiKey, apiSecret);
    }

    if (provider === "okx") {
      const config = await okxGet<Array<{ perm?: string }>>("/api/v5/account/config", {}, apiKey, apiSecret, passphrase);
      const permissions = (config[0]?.perm || "").split(",").map((x) => x.trim()).filter(Boolean);
      if (!permissions.includes("read_only") || permissions.some((p) => p === "trade" || p === "withdraw")) {
        throw new Error("TrustPoint only accepts an OKX API key with Read permission and no Trade/Withdraw permission");
      }
      await okxGet("/api/v5/account/balance", {}, apiKey, apiSecret, passphrase);
    }

    if (provider === "kraken") {
      const info = await krakenPost<{ permissions?: string[] }>("/0/private/GetApiKeyInfo", {}, apiKey, apiSecret);
      const permissions = info.permissions || [];
      const unsafe = ["add-funds", "withdraw-funds", "earn-funds", "modify-trades", "close-trades", "add-withdraw-address", "update-withdraw-address"];
      if (permissions.some((p) => unsafe.includes(p))) throw new Error("TrustPoint only accepts a Kraken key with query/read permissions and no trading or withdrawal permissions");
      if (!permissions.includes("query-funds")) throw new Error("Kraken Query Funds permission is required");
      await krakenPost("/0/private/Balance", {}, apiKey, apiSecret);
    }

    const now = new Date().toISOString();
    const stored: StoredExchangeConnection = {
      provider,
      apiKey: encryptCredential(apiKey),
      apiSecret: encryptCredential(apiSecret),
      passphrase: passphrase ? encryptCredential(passphrase) : undefined,
      apiKeyHint: maskApiKey(apiKey),
      connectedAt: now,
      lastSyncedAt: now,
    };
    await prisma.platformSetting.upsert({
      where: { key: exchangeConnectionKey(provider, auth.user.id) },
      update: { value: JSON.stringify(stored) },
      create: { key: exchangeConnectionKey(provider, auth.user.id), value: JSON.stringify(stored) },
    });
    return NextResponse.json({ success: true, provider, connected: true, readOnly: true, apiKeyHint: stored.apiKeyHint });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not connect exchange";
    return NextResponse.json({ error: `${provider.toUpperCase()} connection failed: ${message}` }, { status: 400 });
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await requireUser(req);
  if ("error" in auth && auth.error) return auth.error;
  const provider = req.nextUrl.searchParams.get("provider");
  if (!isProvider(provider)) return NextResponse.json({ error: "Unsupported exchange" }, { status: 400 });
  await prisma.platformSetting.deleteMany({ where: { key: exchangeConnectionKey(provider, auth.user.id) } });
  return NextResponse.json({ success: true, provider, connected: false });
}
