import { Prisma } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createUserToken, hashPassword } from "@/lib/auth";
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
            isVerified: true,
            emailVerified: true,
            isActive: true,
          },
        })
      : await prisma.user.create({
          data: {
            fullName: data.fullName,
            email,
            phone: data.phone,
            country: data.country,
            passwordHash,
            isVerified: true,
            emailVerified: true,
            isActive: true,
          },
        });

    const token = await createUserToken({ id: user.id, email: user.email });
    const res = NextResponse.json(
      {
        success: true,
        user: {
          id: user.id,
          email: user.email,
          fullName: user.fullName,
          balance: user.balance,
        },
      },
      { status: 201 }
    );

    res.cookies.set("tp_user_token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return res;
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return NextResponse.json({ error: "An account with this email already exists" }, { status: 409 });
    }
    console.error("Signup error:", error);
    return NextResponse.json({ error: "Could not create account" }, { status: 500 });
  }
}
