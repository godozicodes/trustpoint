import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/user-auth";
import {
  bybitGet,
  connectionSettingKey,
  decryptCredential,
  type StoredBybitConnection,
} from "@/lib/bybit";

type WalletCoin = {
  coin?: string;
  walletBalance?: string;
  equity?: string;
  usdValue?: string;
  unrealisedPnl?: string;
};

type WalletAccount = {
  totalEquity?: string;
  totalWalletBalance?: string;
  totalAvailableBalance?: string;
  totalPerpUPL?: string;
  coin?: WalletCoin[];
};

type WalletResult = {
  list?: WalletAccount[];
};

type BybitPosition = {
  symbol?: string;
  side?: string;
  size?: string;
  avgPrice?: string;
  markPrice?: string;
  positionValue?: string;
  unrealisedPnl?: string;
  cumRealisedPnl?: string;
  leverage?: string;
  liqPrice?: string;
  updatedTime?: string;
};

type PositionResult = {
  list?: BybitPosition[];
};

const number = (value?: string) => {
  const parsed = Number(value || 0);
  return Number.isFinite(parsed) ? parsed : 0;
};

export async function GET(req: NextRequest) {
  const auth = await requireUser(req);
  if ("error" in auth && auth.error) return auth.error;

  const key = connectionSettingKey(auth.user.id);
  const row = await prisma.platformSetting.findUnique({ where: { key } });
  if (!row) return NextResponse.json({ connected: false });

  try {
    const stored = JSON.parse(row.value) as StoredBybitConnection;
    const apiKey = decryptCredential(stored.apiKey);
    const apiSecret = decryptCredential(stored.apiSecret);

    const [walletResult, positionResult] = await Promise.all([
      bybitGet<WalletResult>(
        "/v5/account/wallet-balance",
        { accountType: "UNIFIED" },
        apiKey,
        apiSecret
      ),
      bybitGet<PositionResult>(
        "/v5/position/list",
        { category: "linear", settleCoin: "USDT", limit: 100 },
        apiKey,
        apiSecret
      ).catch(() => ({ list: [] })),
    ]);

    const account = walletResult.list?.[0] || {};
    const assets = (account.coin || [])
      .map((coin) => ({
        coin: coin.coin || "",
        walletBalance: number(coin.walletBalance),
        equity: number(coin.equity),
        usdValue: number(coin.usdValue),
        unrealisedPnl: number(coin.unrealisedPnl),
      }))
      .filter((coin) => coin.coin)
      .sort((a, b) => b.usdValue - a.usdValue);

    const positions = (positionResult.list || [])
      .map((position) => ({
        symbol: position.symbol || "",
        side: position.side || "",
        size: number(position.size),
        avgPrice: number(position.avgPrice),
        markPrice: number(position.markPrice),
        positionValue: number(position.positionValue),
        unrealisedPnl: number(position.unrealisedPnl),
        realisedPnl: number(position.cumRealisedPnl),
        leverage: number(position.leverage),
        liqPrice: number(position.liqPrice),
        updatedTime: position.updatedTime || null,
      }))
      .filter((position) => position.symbol && position.size > 0);

    const lastSyncedAt = new Date().toISOString();
    const updated: StoredBybitConnection = { ...stored, lastSyncedAt };
    await prisma.platformSetting.update({
      where: { key },
      data: { value: JSON.stringify(updated) },
    });

    return NextResponse.json(
      {
        connected: true,
        readOnly: true,
        apiKeyHint: stored.apiKeyHint,
        lastSyncedAt,
        account: {
          totalEquity: number(account.totalEquity),
          totalWalletBalance: number(account.totalWalletBalance),
          totalAvailableBalance: number(account.totalAvailableBalance),
          totalPerpUPL: number(account.totalPerpUPL),
          assets,
        },
        positions,
      },
      { headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not sync Bybit account";
    return NextResponse.json(
      {
        connected: true,
        syncError: `Bybit sync failed: ${message}`,
      },
      { status: 502, headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  }
}
