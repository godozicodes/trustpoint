import { NextRequest, NextResponse } from "next/server";
import { createUserToken, verifyPassword } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email = String(body.email || "").trim().toLowerCase();
    const code = String(body.code || "").trim();

    if (!email || !/^\d{6}$/.test(code)) {
      return NextResponse.json({ error: "Enter the 6-digit verification code" }, { status: 400 });
    }

    const otp = await prisma.otpCode.findFirst({
      where: {
        email,
        purpose: "signup",
        used: false,
        expiresAt: { gt: new Date() },
      },
      orderBy: { createdAt: "desc" },
    });

    if (!otp || !otp.userId || !(await verifyPassword(code, otp.code))) {
      return NextResponse.json({ error: "Invalid or expired verification code" }, { status: 400 });
    }

    const user = await prisma.$transaction(async (tx) => {
      await tx.otpCode.updateMany({
        where: { email, purpose: "signup", used: false },
        data: { used: true },
      });
      return tx.user.update({
        where: { id: otp.userId! },
        data: { emailVerified: true, isVerified: true },
      });
    });

    const token = await createUserToken({ id: user.id, email: user.email });
    const response = NextResponse.json({ success: true });
    response.cookies.set("tp_user_token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return response;
  } catch (error) {
    console.error("Verify email error:", error);
    return NextResponse.json({ error: "Could not verify email" }, { status: 500 });
  }
}
