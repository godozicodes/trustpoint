import { Prisma } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { hashPassword } from "@/lib/auth";
import { generateOtp, sendOtpEmail } from "@/lib/email";
import { prisma } from "@/lib/prisma";
import { clientIp, parseLocation, persistUserLocation } from "@/lib/location-server";

const signupSchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(254),
  phone: z.string().trim().min(7).max(30),
  country: z.string().trim().min(2).max(80),
  password: z.string().min(8).max(128),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const location = parseLocation(body.location);
    if (!location) {
      return NextResponse.json(
        { error: "Precise location is required to create an account", code: "LOCATION_REQUIRED" },
        { status: 403 },
      );
    }

    const parsed = signupSchema.safeParse(body);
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
    const code = generateOtp();
    const codeHash = await hashPassword(code);
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    const user = await prisma.$transaction(async (tx) => {
      const savedUser = existing
        ? await tx.user.update({
            where: { id: existing.id },
            data: {
              fullName: data.fullName,
              phone: data.phone,
              country: data.country,
              passwordHash,
              isVerified: false,
              emailVerified: false,
              isActive: true,
            },
          })
        : await tx.user.create({
            data: {
              fullName: data.fullName,
              email,
              phone: data.phone,
              country: data.country,
              passwordHash,
              isVerified: false,
              emailVerified: false,
              isActive: true,
            },
          });

      await tx.otpCode.updateMany({
        where: { email, purpose: "signup", used: false },
        data: { used: true },
      });

      await tx.otpCode.create({
        data: {
          userId: savedUser.id,
          email,
          code: codeHash,
          purpose: "signup",
          expiresAt,
        },
      });

      return savedUser;
    });

    await persistUserLocation({
      userId: user.id,
      location,
      source: "signup",
      ip: clientIp(req),
      userAgent: req.headers.get("user-agent"),
    });

    await sendOtpEmail({ to: user.email, code, purpose: "signup" });

    return NextResponse.json(
      {
        success: true,
        needsVerification: true,
        email: user.email,
        message: "Verification code sent",
      },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return NextResponse.json({ error: "An account with this email already exists" }, { status: 409 });
    }
    console.error("Signup error:", error);
    return NextResponse.json({ error: "Could not create account or send verification code" }, { status: 500 });
  }
}
