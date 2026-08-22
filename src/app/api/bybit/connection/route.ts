import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/user-auth";
import {
  bybitGet,
  connectionSettingKey,
  encryptCredential,
  maskApiKey,
  type StoredBybitConnection,
} from "@/lib/bybit";

type ApiKeyInfo = {
  readOnly: number;
  apiKey: string;
  permissions?: Record<string, string[]>;
};

type WalletResult = {
  list?: Array<{ totalEquity?: string }>;
};

export async function GET(req: NextRequest) {
  const auth = await requireUser(req);
  if ("error" in auth && auth.error) return auth.error;

  const row = await prisma.platformSetting.findUnique({
    where: { key: connectionSettingKey(auth.user.id) },
    select: { value: true, updatedAt: true },
  });

  if (!row) return NextResponse.json({ connected: false });

  try {
    const stored = JSON.parse(row.value) as StoredBybitConnection;
    return NextResponse.json({
      connected: true,
      apiKeyHint: stored.apiKeyHint,
      connectedAt: stored.connectedAt,
      lastSyncedAt: stored.lastSyncedAt || row.updatedAt.toISOString(),
      readOnly: true,
    });
  } catch {
    return NextResponse.json({ connected: false });
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireUser(req);
  if ("error" in auth && auth.error) return auth.error;

  let body: { apiKey?: string; apiSecret?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const apiKey = body.apiKey?.trim() || "";
  const apiSecret = body.apiSecret?.trim() || "";
  if (apiKey.length < 8 || apiKey.length > 200 || apiSecret.length < 8 || apiSecret.length > 300) {
    return NextResponse.json({ error: "Enter a valid Bybit API key and secret" }, { status: 400 });
  }

  try {
    const info = await bybitGet<ApiKeyInfo>("/v5/user/query-api", {}, apiKey, apiSecret);
    if (Number(info.readOnly) !== 1) {
      return NextResponse.json(
        { error: "For safety, TrustPoint only accepts a Read-Only Bybit API key. Disable all trading and withdrawal access, then try again." },
        { status: 400 }
      );
    }

    const wallet = await bybitGet<WalletResult>(
      "/v5/account/wallet-balance",
      { accountType: "UNIFIED" },
      apiKey,
      apiSecret
    );
    if (!Array.isArray(wallet.list)) {
      return NextResponse.json({ error: "This key cannot read the Unified Trading Account" }, { status: 400 });
    }

    const now = new Date().toISOString();
    const stored: StoredBybitConnection = {
      apiKey: encryptCredential(apiKey),
      apiSecret: encryptCredential(apiSecret),
      apiKeyHint: maskApiKey(apiKey),
      connectedAt: now,
      lastSyncedAt: now,
    };

    await prisma.platformSetting.upsert({
      where: { key: connectionSettingKey(auth.user.id) },
      update: { value: JSON.stringify(stored) },
      create: { key: connectionSettingKey(auth.user.id), value: JSON.stringify(stored) },
    });

    return NextResponse.json({
      success: true,
      connected: true,
      apiKeyHint: stored.apiKeyHint,
      readOnly: true,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not connect to Bybit";
    return NextResponse.json(
      { error: `Bybit connection failed: ${message}` },
      { status: 400 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await requireUser(req);
  if ("error" in auth && auth.error) return auth.error;

  await prisma.platformSetting.deleteMany({
    where: { key: connectionSettingKey(auth.user.id) },
  });

  return NextResponse.json({ success: true, connected: false });
}
