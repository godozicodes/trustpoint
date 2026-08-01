import { NextRequest, NextResponse } from "next/server";
import { hashPassword } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email = String(body.email || "").trim().toLowerCase();
    const code = String(body.code || "").trim();
    const password = String(body.password || "");

    if (!email || !/^\d{6}$/.test(code) || password.length < 8) {
      return NextResponse.json({ error: "Enter a valid code and a password of at least 8 characters" }, { status: 400 });
    }

    const otp = await prisma.otpCode.findFirst({
      where: { email, code, purpose: "reset", used: false, expiresAt: { gt: new Date() } },
      orderBy: { createdAt: "desc" },
    });
    if (!otp || !otp.userId) return NextResponse.json({ error: "Invalid or expired reset code" }, { status: 400 });

    const passwordHash = await hashPassword(password);
    await prisma.$transaction([
      prisma.user.update({ where: { id: otp.userId }, data: { passwordHash } }),
      prisma.otpCode.update({ where: { id: otp.id }, data: { used: true } }),
      prisma.userSession.deleteMany({ where: { userId: otp.userId } }),
    ]);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Reset password error:", error);
    return NextResponse.json({ error: "Could not reset password" }, { status: 500 });
  }
}
