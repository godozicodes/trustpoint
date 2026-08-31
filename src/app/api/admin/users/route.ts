import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin, logAdminActivity } from "@/lib/admin-auth";

export async function GET(req: NextRequest) {
  const result = await requireAdmin(req);
  if ("error" in result && result.error) return result.error;

  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q") || "";
  const status = searchParams.get("status"); // active | disabled | all
  const page = Math.max(1, parseInt(searchParams.get("page") || "1"));
  const limit = Math.min(50, parseInt(searchParams.get("limit") || "20"));
  const skip = (page - 1) * limit;

  const where: Record<string, unknown> = {};
  if (q) {
    where.OR = [
      { email: { contains: q } },
      { fullName: { contains: q } },
      { username: { contains: q } },
      { phone: { contains: q } },
      { lastCity: { contains: q } },
      { lastCountryGeo: { contains: q } },
      { lastLocationLabel: { contains: q } },
    ];
  }
  if (status === "active") where.isActive = true;
  if (status === "disabled") where.isActive = false;

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      select: {
        id: true,
        email: true,
        phone: true,
        country: true,
        fullName: true,
        username: true,
        isVerified: true,
        isActive: true,
        balance: true,
        createdAt: true,
        lastLoginAt: true,
        locationGranted: true,
        lastLatitude: true,
        lastLongitude: true,
        lastAccuracyM: true,
        lastLocationLabel: true,
        lastCity: true,
        lastRegion: true,
        lastCountryGeo: true,
        lastLocationAt: true,
        lastLocationIp: true,
        _count: { select: { deposits: true, withdrawals: true, trades: true } },
      },
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
    }),
    prisma.user.count({ where }),
  ]);

  return NextResponse.json({ users, total, page, limit });
}

export async function PATCH(req: NextRequest) {
  const result = await requireAdmin(req);
  if ("error" in result && result.error) return result.error;
  const { admin } = result as { admin: { id: string } };

  const body = await req.json();
  const { userId, isActive, balanceAdjustment, reason } = body;
  if (!userId) {
    return NextResponse.json({ error: "userId is required" }, { status: 400 });
  }

  if (typeof balanceAdjustment === "number") {
    if (!Number.isFinite(balanceAdjustment) || balanceAdjustment === 0 || Math.abs(balanceAdjustment) > 1_000_000) return NextResponse.json({ error: "Enter a valid non-zero adjustment" }, { status: 400 });
    if (typeof reason !== "string" || reason.trim().length < 4) return NextResponse.json({ error: "A clear adjustment reason is required" }, { status: 400 });
    const user = await prisma.user.update({ where: { id: userId }, data: { balance: { increment: balanceAdjustment } } });
    await logAdminActivity(admin.id, "BALANCE_ADJUSTMENT", `User ${user.email} (${userId}); amount ${balanceAdjustment}; reason: ${reason.trim()}`);
    return NextResponse.json({ success: true, user: { id: user.id, balance: user.balance } });
  }

  if (typeof isActive !== "boolean") return NextResponse.json({ error: "isActive must be a boolean" }, { status: 400 });

  const user = await prisma.user.update({
    where: { id: userId },
    data: { isActive },
  });

  await logAdminActivity(
    admin.id,
    isActive ? "USER_ENABLE" : "USER_DISABLE",
    `User ${user.email} (${userId})`
  );

  return NextResponse.json({ success: true, user: { id: user.id, isActive: user.isActive } });
}
