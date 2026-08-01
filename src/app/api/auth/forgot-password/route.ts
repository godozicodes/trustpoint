import { NextRequest, NextResponse } from "next/server";
import { generateOtp, sendOtpEmail } from "@/lib/email";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const email = String((await req.json()).email || "").trim().toLowerCase();
    if (!email) return NextResponse.json({ error: "Enter your email address" }, { status: 400 });

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return NextResponse.json({ success: true });

    const recent = await prisma.otpCode.findFirst({
      where: { email, purpose: "reset", createdAt: { gt: new Date(Date.now() - 60_000) } },
      orderBy: { createdAt: "desc" },
    });
    if (recent) return NextResponse.json({ error: "Please wait one minute before requesting another code" }, { status: 429 });

    await prisma.otpCode.updateMany({ where: { email, purpose: "reset", used: false }, data: { used: true } });
    const code = generateOtp();
    await prisma.otpCode.create({
      data: { userId: user.id, email, code, purpose: "reset", expiresAt: new Date(Date.now() + 10 * 60_000) },
    });
    await sendOtpEmail({ to: email, code, purpose: "reset" });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Forgot password error:", error);
    return NextResponse.json({ error: "Could not send reset code" }, { status: 500 });
  }
}
