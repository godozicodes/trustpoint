import { Prisma } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { hashPassword } from "@/lib/auth";
import { generateOtp, sendOtpEmail } from "@/lib/email";
import { prisma } from "@/lib/prisma";

const signupSchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(254),
  phone: z.string().trim().min(7).max(30),
  country: z.string().trim().min(2).max(80),
  password: z.string().min(8).max(128),
});

export async function POST(req: NextRequest) {
  try {
    const parsed = signupSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "Please check your account details" }, { status: 400 });
    }

    const data = parsed.data;
    const email = data.email.toLowerCase();
    const existing = await prisma.user.findUnique({ where: { email } });

    if (existing?.emailVerified) {
      return NextResponse.json({ error: "An account with this email already exists" }, { status: 409 });
    }

    const passwordHash = await hashPassword(data.password);
    const user = existing
      ? await prisma.user.update({
          where: { id: existing.id },
          data: {
            fullName: data.fullName,
            phone: data.phone,
            country: data.country,
            passwordHash,
            isVerified: false,
            emailVerified: false,
          },
        })
      : await prisma.user.create({
          data: {
            fullName: data.fullName,
            email,
            phone: data.phone,
            country: data.country,
            passwordHash,
            isVerified: false,
            emailVerified: false,
          },
        });

    const recent = await prisma.otpCode.findFirst({
      where: { email, purpose: "signup", createdAt: { gt: new Date(Date.now() - 60_000) } },
      orderBy: { createdAt: "desc" },
    });
    if (recent) {
      return NextResponse.json({ error: "Please wait one minute before requesting another code" }, { status: 429 });
    }

    await prisma.otpCode.updateMany({
      where: { email, purpose: "signup", used: false },
      data: { used: true },
    });

    const code = generateOtp();
    await prisma.otpCode.create({
      data: {
        userId: user.id,
        email,
        code,
        purpose: "signup",
        expiresAt: new Date(Date.now() + 10 * 60_000),
      },
    });

    try {
      await sendOtpEmail({ to: email, code, purpose: "signup" });
    } catch (error) {
      console.error("OTP email error:", error);
      return NextResponse.json({ error: "Account created, but the verification email could not be sent" }, { status: 502 });
    }

    return NextResponse.json({ success: true, email }, { status: 201 });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return NextResponse.json({ error: "An account with this email already exists" }, { status: 409 });
    }
    console.error("Signup error:", error);
    return NextResponse.json({ error: "Could not create account" }, { status: 500 });
  }
}
