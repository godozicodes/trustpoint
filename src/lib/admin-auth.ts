import { NextRequest, NextResponse } from "next/server";
import { verifyAdminToken } from "./auth";
import { prisma } from "./prisma";

export async function requireAdmin(req: NextRequest) {
  const token =
    req.cookies.get("tp_admin_token")?.value ||
    req.headers.get("authorization")?.replace("Bearer ", "");

  if (!token) {
    return { error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  }

  const payload = await verifyAdminToken(token);
  if (!payload) {
    return { error: NextResponse.json({ error: "Invalid or expired token" }, { status: 401 }) };
  }

  const admin = await prisma.admin.findUnique({ where: { id: payload.id } });
  if (!admin || !admin.isActive) {
    return { error: NextResponse.json({ error: "Admin account disabled" }, { status: 403 }) };
  }

  return { admin, payload };
}

export async function logAdminActivity(
  adminId: string,
  action: string,
  details?: string,
  ip?: string
) {
  try {
    await prisma.adminActivityLog.create({
      data: { adminId, action, details, ip },
    });
  } catch {
    // non-blocking
  }
}
