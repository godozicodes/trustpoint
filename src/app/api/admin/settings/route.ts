import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { logAdminActivity, requireAdmin } from "@/lib/admin-auth";

const allowedKeys = new Set([
  "platform_name",
  "support_email",
  "support_telegram",
  "maintenance_mode",
  "min_trade_amount",
  "copy_trading_master_name",
  "copy_trading_bybit_url",
  "copy_trading_enabled",
]);

export async function GET(req: NextRequest) {
  const result = await requireAdmin(req);
  if ("error" in result && result.error) return result.error;

  const rows = await prisma.platformSetting.findMany({
    where: { key: { in: Array.from(allowedKeys) } },
    orderBy: { key: "asc" },
  });
  return NextResponse.json({
    settings: Object.fromEntries(rows.map((row) => [row.key, row.value])),
  });
}

export async function PATCH(req: NextRequest) {
  const result = await requireAdmin(req);
  if ("error" in result && result.error) return result.error;
  const { admin } = result;

  const body = await req.json();
  const entries = Object.entries(body.settings || {}).filter(
    ([key, value]) => allowedKeys.has(key) && typeof value === "string"
  ) as Array<[string, string]>;

  if (entries.length === 0) {
    return NextResponse.json({ error: "No valid settings supplied" }, { status: 400 });
  }
  if (entries.some(([, value]) => value.length > 1000)) {
    return NextResponse.json({ error: "A setting value is too long" }, { status: 400 });
  }

  await prisma.$transaction(
    entries.map(([key, value]) =>
      prisma.platformSetting.upsert({
        where: { key },
        update: { value: value.trim() },
        create: { key, value: value.trim() },
      })
    )
  );
  await logAdminActivity(admin.id, "SETTINGS_UPDATE", entries.map(([key]) => key).join(", "));
  return NextResponse.json({ success: true });
}
