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

type OverviewCoin = {
  coin?: string;
  equity?: string;
};

type OverviewCategory = {
  category?: string;
  equity?: string;
  coinDetail?: OverviewCoin[];
};

type OverviewAccount = {
  accountType?: string;
  totalEquity?: string;
  valuationCurrency?: string;
  snapshotTime?: string;
  coinDetail?: OverviewCoin[];
  categories?: OverviewCategory[];
};

type AssetOverviewResult = {
  totalEquity?: string;
  list?: OverviewAccount[];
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

    const [walletResult, assetOverviewResult, positionResult] = await Promise.all([
      bybitGet<WalletResult>(
        "/v5/account/wallet-balance",
        { accountType: "UNIFIED" },
        apiKey,
        apiSecret
      ),
      bybitGet<AssetOverviewResult>(
        "/v5/asset/asset-overview",
        { valuationCurrency: "USD" },
        apiKey,
        apiSecret
      ).catch(() => null),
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

    const overviewAccounts = assetOverviewResult?.list || [];
    const copyTradingOverview = overviewAccounts.find((item) => item.accountType === "CopyTrading");
    const classicCopyCategory = copyTradingOverview?.categories?.find(
      (item) => item.category === "Copy Trading Classic"
    );
    const fundingOverview = overviewAccounts.find((item) => item.accountType === "FundingAccount");
    const unifiedOverview = overviewAccounts.find((item) => item.accountType === "UnifiedTradingAccount");

    const copyTradingAssets = (classicCopyCategory?.coinDetail || [])
      .map((coin) => ({ coin: coin.coin || "", equity: number(coin.equity) }))
      .filter((coin) => coin.coin);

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
        tradeEnabled: Boolean(stored.tradeEnabled),
        withdrawalsEnabled: false,
        apiKeyHint: stored.apiKeyHint,
        lastSyncedAt,
        copyTrading: {
          classicEquity: number(classicCopyCategory?.equity),
          totalCopyTradingEquity: number(copyTradingOverview?.totalEquity),
          assets: copyTradingAssets,
          snapshotTime: copyTradingOverview?.snapshotTime || null,
          availableFromOverview: Boolean(assetOverviewResult),
        },
        overview: {
          totalEquity: number(assetOverviewResult?.totalEquity),
          fundingEquity: number(fundingOverview?.totalEquity),
          unifiedEquity: number(unifiedOverview?.totalEquity),
        },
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
