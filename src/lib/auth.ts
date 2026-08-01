import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";

const ADMIN_SECRET = new TextEncoder().encode(
  process.env.ADMIN_JWT_SECRET || "dev-admin-secret-change-me"
);
const USER_SECRET = new TextEncoder().encode(
  process.env.USER_JWT_SECRET || "dev-user-secret-change-me"
);

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(
  password: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function createAdminToken(payload: {
  id: string;
  email: string;
  role: string;
}): Promise<string> {
  return new SignJWT({ ...payload, type: "admin" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("8h")
    .sign(ADMIN_SECRET);
}

export async function createUserToken(payload: {
  id: string;
  email: string;
}): Promise<string> {
  return new SignJWT({ ...payload, type: "user" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(USER_SECRET);
}

export async function verifyAdminToken(token: string) {
  try {
    const { payload } = await jwtVerify(token, ADMIN_SECRET);
    if (payload.type !== "admin") return null;
    return payload as { id: string; email: string; role: string; type: string };
  } catch {
    return null;
  }
}

export async function verifyUserToken(token: string) {
  try {
    const { payload } = await jwtVerify(token, USER_SECRET);
    if (payload.type !== "user") return null;
    return payload as { id: string; email: string; type: string };
  } catch {
    return null;
  }
}

export async function getAdminFromCookies() {
  const cookieStore = await cookies();
  const token = cookieStore.get("tp_admin_token")?.value;
  if (!token) return null;
  return verifyAdminToken(token);
}

export async function getUserFromCookies() {
  const cookieStore = await cookies();
  const token = cookieStore.get("tp_user_token")?.value;
  if (!token) return null;
  return verifyUserToken(token);
}

export function generateOtp(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}
