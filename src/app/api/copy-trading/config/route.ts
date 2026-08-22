import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const COPY_KEYS = [
  "copy_trading_master_name",
  "copy_trading_bybit_url",
  "copy_trading_enabled",
] as const;

export async function GET() {
  const rows = await prisma.platformSetting.findMany({
    where: { key: { in: [...COPY_KEYS] } },
    select: { key: true, value: true },
  });

  const values = Object.fromEntries(rows.map((row) => [row.key, row.value.trim()]));
  const bybitUrl = values.copy_trading_bybit_url || "";
  const validBybitUrl = /^https:\/\/(www\.)?bybit\.com\//i.test(bybitUrl) ? bybitUrl : "";

  return NextResponse.json(
    {
      enabled: values.copy_trading_enabled !== "false",
      masterName: values.copy_trading_master_name || "TrustPointFX",
      bybitUrl: validBybitUrl,
      connected: Boolean(validBybitUrl),
    },
    { headers: { "Cache-Control": "no-store, max-age=0" } }
  );
}
