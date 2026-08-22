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
        tradeEnabled: Boolean(stored.tradeEnabled),
        withdrawalsEnabled: Boolean(stored.withdrawalsEnabled),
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
  let body: {
    provider?: unknown;
    apiKey?: string;
    apiSecret?: string;
    passphrase?: string;
    allowTrustPointTransfers?: boolean;
  };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  if (!isProvider(body.provider)) {
    return NextResponse.json({ error: "Unsupported exchange" }, { status: 400 });
  }

  const provider = body.provider;
  const apiKey = body.apiKey?.trim() || "";
  const apiSecret = body.apiSecret?.trim() || "";
  const passphrase = body.passphrase?.trim() || "";
  const allowTrustPointTransfers = Boolean(body.allowTrustPointTransfers);

  if (apiKey.length < 6 || apiSecret.length < 6) {
    return NextResponse.json({ error: "Enter a valid API key and secret" }, { status: 400 });
  }
  if (provider === "okx" && passphrase.length < 1) {
    return NextResponse.json({ error: "OKX requires the API passphrase" }, { status: 400 });
  }
  if (allowTrustPointTransfers && !["bybit", "binance"].includes(provider)) {
    return NextResponse.json(
      { error: "In-app Transfer to TrustPoint is currently available for Bybit and Binance only" },
      { status: 400 }
    );
  }

  let withdrawalsEnabled = false;

  try {
    if (provider === "bybit") {
      const info = await bybitGet<{
        readOnly: number;
        permissions?: {
          ContractTrade?: string[];
          Spot?: string[];
          Wallet?: string[];
          Options?: string[];
        };
      }>("/v5/user/query-api", {}, apiKey, apiSecret);

      if (Number(info.readOnly) !== 0) {
        throw new Error("Create a Bybit Read-Write API key with trading permission");
      }

      const permissions = info.permissions || {};
      const tradeEnabled =
        (permissions.ContractTrade || []).includes("Order") ||
        (permissions.Spot || []).includes("SpotTrade") ||
        (permissions.Options || []).includes("OptionsTrade");
      if (!tradeEnabled) {
        throw new Error("Enable Spot or Contract trading permission on the Bybit API key");
      }

      const walletPermissions = permissions.Wallet || [];
      withdrawalsEnabled = walletPermissions.includes("Withdraw");
      if (walletPermissions.some((permission) => ["AccountTransfer", "SubMemberTransfer"].includes(permission))) {
        throw new Error("Disable Bybit account-transfer/subaccount-transfer permissions before connecting");
      }
      if (allowTrustPointTransfers && !withdrawalsEnabled) {
        throw new Error("Enable Bybit Withdraw permission to use Transfer to TrustPoint");
      }
      if (!allowTrustPointTransfers && withdrawalsEnabled) {
        throw new Error("Disable Bybit Withdraw permission, or enable Transfer to TrustPoint in this form");
      }

      await bybitGet("/v5/account/wallet-balance", { accountType: "UNIFIED" }, apiKey, apiSecret);
    }

    if (provider === "binance") {
      const permissions = await binanceGet<{
        enableReading?: boolean;
        enableWithdrawals?: boolean;
        enableSpotAndMarginTrading?: boolean;
        enableFutures?: boolean;
        enableMargin?: boolean;
        enableVanillaOptions?: boolean;
        enableInternalTransfer?: boolean;
        permitsUniversalTransfer?: boolean;
      }>("/sapi/v1/account/apiRestrictions", {}, apiKey, apiSecret);

      if (!permissions.enableReading) {
        throw new Error("Binance API reading permission is required");
      }

      const tradeEnabled = Boolean(
        permissions.enableSpotAndMarginTrading ||
          permissions.enableFutures ||
          permissions.enableVanillaOptions
      );
      if (!tradeEnabled) {
        throw new Error("Enable Spot, Futures, or Options trading on the Binance API key");
      }

      withdrawalsEnabled = Boolean(permissions.enableWithdrawals);
      if (permissions.enableInternalTransfer || permissions.permitsUniversalTransfer) {
        throw new Error("Disable Binance internal/universal transfer permissions before connecting");
      }
      if (allowTrustPointTransfers && !withdrawalsEnabled) {
        throw new Error("Enable Binance withdrawals to use Transfer to TrustPoint");
      }
      if (!allowTrustPointTransfers && withdrawalsEnabled) {
        throw new Error("Disable Binance withdrawals, or enable Transfer to TrustPoint in this form");
      }

      await binanceGet("/api/v3/account", {}, apiKey, apiSecret);
    }

    if (provider === "okx") {
      const config = await okxGet<Array<{ perm?: string }>>(
        "/api/v5/account/config",
        {},
        apiKey,
        apiSecret,
        passphrase
      );
      const permissions = (config[0]?.perm || "")
        .split(",")
        .map((value) => value.trim())
        .filter(Boolean);

      if (!permissions.includes("read_only") || !permissions.includes("trade")) {
        throw new Error("OKX API key must have both Read and Trade permissions");
      }
      if (permissions.includes("withdraw")) {
        throw new Error("Disable OKX Withdraw permission; in-app TrustPoint transfers for OKX are not enabled yet");
      }

      await okxGet("/api/v5/account/balance", {}, apiKey, apiSecret, passphrase);
    }

    if (provider === "kraken") {
      const info = await krakenPost<{ permissions?: string[] }>(
        "/0/private/GetApiKeyInfo",
        {},
        apiKey,
        apiSecret
      );
      const permissions = info.permissions || [];
      if (!permissions.includes("query-funds")) {
        throw new Error("Kraken Query Funds permission is required");
      }
      if (!permissions.includes("modify-trades") && !permissions.includes("close-trades")) {
        throw new Error("Enable Kraken order/trading permission on this API key");
      }

      const unsafe = [
        "add-funds",
        "withdraw-funds",
        "earn-funds",
        "add-withdraw-address",
        "update-withdraw-address",
      ];
      if (permissions.some((permission) => unsafe.includes(permission))) {
        throw new Error("Disable Kraken funding/withdrawal permissions; in-app TrustPoint transfers for Kraken are not enabled yet");
      }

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
      tradeEnabled: true,
      withdrawalsEnabled,
    };

    await prisma.platformSetting.upsert({
      where: { key: exchangeConnectionKey(provider, auth.user.id) },
      update: { value: JSON.stringify(stored) },
      create: { key: exchangeConnectionKey(provider, auth.user.id), value: JSON.stringify(stored) },
    });

    return NextResponse.json({
      success: true,
      provider,
      connected: true,
      tradeEnabled: true,
      withdrawalsEnabled,
      apiKeyHint: stored.apiKeyHint,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not connect exchange";
    return NextResponse.json({ error: `${provider.toUpperCase()} connection failed: ${message}` }, { status: 400 });
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await requireUser(req);
  if ("error" in auth && auth.error) return auth.error;
  const provider = req.nextUrl.searchParams.get("provider");
  if (!isProvider(provider)) {
    return NextResponse.json({ error: "Unsupported exchange" }, { status: 400 });
  }
  await prisma.platformSetting.deleteMany({
    where: { key: exchangeConnectionKey(provider, auth.user.id) },
  });
  return NextResponse.json({ success: true, provider, connected: false });
}
