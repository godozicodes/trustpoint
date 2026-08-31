import { NextRequest, NextResponse } from "next/server";
import { verifyUserToken } from "./auth";
import { prisma } from "./prisma";

export async function requireUser(req: NextRequest, options?: { requireLocation?: boolean }) {
  const token =
    req.cookies.get("tp_user_token")?.value ||
    req.headers.get("authorization")?.replace("Bearer ", "");

  if (!token) {
    return { error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  }

  const payload = await verifyUserToken(token);
  if (!payload) {
    return { error: NextResponse.json({ error: "Invalid or expired session" }, { status: 401 }) };
  }

  const user = await prisma.user.findUnique({ where: { id: payload.id } });
  if (!user || !user.isActive) {
    return { error: NextResponse.json({ error: "Account unavailable" }, { status: 403 }) };
  }

  if (options?.requireLocation !== false && !user.locationGranted) {
    return {
      error: NextResponse.json(
        { error: "Precise location is required to use TrustPoint", code: "LOCATION_REQUIRED" },
        { status: 403 },
      ),
    };
  }

  return { user, payload };
}
