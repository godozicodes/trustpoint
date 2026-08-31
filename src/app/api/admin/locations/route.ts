import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin-auth";

export async function GET(req: NextRequest) {
  const result = await requireAdmin(req);
  if ("error" in result && result.error) return result.error;

  const { searchParams } = new URL(req.url);
  const userId = searchParams.get("userId");

  if (userId) {
    const [user, history] = await Promise.all([
      prisma.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          fullName: true,
          email: true,
          country: true,
          lastLatitude: true,
          lastLongitude: true,
          lastAccuracyM: true,
          lastLocationLabel: true,
          lastCity: true,
          lastRegion: true,
          lastCountryGeo: true,
          lastLocationAt: true,
          lastLocationIp: true,
          locationGranted: true,
        },
      }),
      prisma.userLocation.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
        take: 50,
      }),
    ]);
    if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });
    return NextResponse.json({ user, history });
  }

  const users = await prisma.user.findMany({
    where: { locationGranted: true, lastLatitude: { not: null }, lastLongitude: { not: null } },
    select: {
      id: true,
      fullName: true,
      email: true,
      country: true,
      lastLatitude: true,
      lastLongitude: true,
      lastAccuracyM: true,
      lastLocationLabel: true,
      lastCity: true,
      lastRegion: true,
      lastCountryGeo: true,
      lastLocationAt: true,
      lastLocationIp: true,
      lastLoginAt: true,
    },
    orderBy: { lastLocationAt: "desc" },
    take: 200,
  });

  return NextResponse.json({ users });
}
