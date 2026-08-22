import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const COPY_KEYS = [
  "copy_trading_master_name",
  "copy_trading_bybit_url",
  "copy_trading_enabled",
] as const;

const DEFAULT_BYBIT_SHARE_URL = "https://bybit.onelink.me/EhY6/s0ogv83f";

function isAllowedBybitUrl(value: string) {
  try {
    const url = new URL(value);
    return (
      url.protocol === "https:" &&
      (url.hostname === "bybit.com" ||
        url.hostname === "www.bybit.com" ||
        url.hostname === "bybit.onelink.me")
    );
  } catch {
    return false;
  }
}

export async function GET() {
  const rows = await prisma.platformSetting.findMany({
    where: { key: { in: [...COPY_KEYS] } },
    select: { key: true, value: true },
  });

  const values = Object.fromEntries(rows.map((row) => [row.key, row.value.trim()]));
  const configuredUrl = values.copy_trading_bybit_url || "";
  const hasConfiguredUrl = isAllowedBybitUrl(configuredUrl);
  const bybitUrl = hasConfiguredUrl ? configuredUrl : DEFAULT_BYBIT_SHARE_URL;

  return NextResponse.json(
    {
      enabled: values.copy_trading_enabled !== "false",
      masterName: hasConfiguredUrl
        ? values.copy_trading_master_name || "Featured Bybit Trader"
        : "Featured Bybit Trader",
      bybitUrl,
      connected: true,
    },
    { headers: { "Cache-Control": "no-store, max-age=0" } }
  );
}
