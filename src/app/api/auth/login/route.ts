import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyPassword, createUserToken } from "@/lib/auth";
import { clientIp, parseLocation, persistUserLocation } from "@/lib/location-server";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    if (!email || !password) return NextResponse.json({ error: "Email and password required" }, { status: 400 });

    const location = parseLocation(body.location);
    if (!location) {
      return NextResponse.json(
        { error: "Precise location is required to sign in", code: "LOCATION_REQUIRED" },
        { status: 403 },
      );
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !user.isActive) return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });

    const valid = await verifyPassword(password, user.passwordHash);
    if (!valid) return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });

    if (!user.emailVerified) {
      return NextResponse.json(
        { error: "Verify your email before logging in", needsVerification: true, email },
        { status: 403 }
      );
    }

    await persistUserLocation({
      userId: user.id,
      location,
      source: "login",
      ip: clientIp(req),
      userAgent: req.headers.get("user-agent"),
    });

    const token = await createUserToken({ id: user.id, email: user.email });
    await prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
    const res = NextResponse.json({ success: true, user: { id: user.id, email: user.email, fullName: user.fullName, username: user.username, balance: user.balance } });
    res.cookies.set("tp_user_token", token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 7 });
    return res;
  } catch (e) {
    console.error("Login error:", e);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
