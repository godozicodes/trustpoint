import { NextRequest, NextResponse } from "next/server";
import { generateOtp, sendOtpEmail } from "@/lib/email";
import { hashPassword } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email = String(body.email || "").trim().toLowerCase();

    if (!email) {
      return NextResponse.json({ error: "Email is required" }, { status: 400 });
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || user.emailVerified) {
      return NextResponse.json({ success: true });
    }

    const latest = await prisma.otpCode.findFirst({
      where: { email, purpose: "signup" },
      orderBy: { createdAt: "desc" },
    });

    if (latest && Date.now() - latest.createdAt.getTime() < 60_000) {
      const retryAfter = Math.ceil((60_000 - (Date.now() - latest.createdAt.getTime())) / 1000);
      return NextResponse.json({ error: `Please wait ${retryAfter} seconds before requesting another code`, retryAfter }, { status: 429 });
    }

    const code = generateOtp();
    const codeHash = await hashPassword(code);

    await prisma.$transaction([
      prisma.otpCode.updateMany({
        where: { email, purpose: "signup", used: false },
        data: { used: true },
      }),
      prisma.otpCode.create({
        data: {
          userId: user.id,
          email,
          code: codeHash,
          purpose: "signup",
          expiresAt: new Date(Date.now() + 10 * 60 * 1000),
        },
      }),
    ]);

    await sendOtpEmail({ to: email, code, purpose: "signup" });
    return NextResponse.json({ success: true, message: "A new verification code was sent" });
  } catch (error) {
    console.error("Resend verification error:", error);
    return NextResponse.json({ error: "Could not resend verification code" }, { status: 500 });
  }
}
