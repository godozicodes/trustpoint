import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

type PublicActivity = {
  id: string;
  type: "signup" | "signin" | "deposit" | "withdrawal";
  firstName: string;
  amount?: number;
  occurredAt: string;
};

function publicFirstName(fullName: string) {
  const firstName = fullName.trim().split(/\s+/)[0] || "Someone";
  return firstName.replace(/[^\p{L}\p{M}'-]/gu, "").slice(0, 24) || "Someone";
}

export async function GET() {
  try {
    const [newUsers, recentLogins, deposits, withdrawals] = await Promise.all([
      prisma.user.findMany({
        where: { isActive: true },
        select: { id: true, fullName: true, createdAt: true },
        orderBy: { createdAt: "desc" },
        take: 12,
      }),
      prisma.user.findMany({
        where: { lastLoginAt: { not: null }, isActive: true },
        select: { id: true, fullName: true, lastLoginAt: true },
        orderBy: { lastLoginAt: "desc" },
        take: 8,
      }),
      prisma.deposit.findMany({
        where: { status: "completed", completedAt: { not: null } },
        select: { id: true, amount: true, completedAt: true, user: { select: { fullName: true } } },
        orderBy: { completedAt: "desc" },
        take: 8,
      }),
      prisma.withdrawal.findMany({
        where: { status: "completed", completedAt: { not: null } },
        select: { id: true, amount: true, completedAt: true, user: { select: { fullName: true } } },
        orderBy: { completedAt: "desc" },
        take: 8,
      }),
    ]);

    const activity: PublicActivity[] = [
      ...newUsers.map((user) => ({
        id: `signup-${user.id}-${user.createdAt.getTime()}`,
        type: "signup" as const,
        firstName: publicFirstName(user.fullName),
        occurredAt: user.createdAt.toISOString(),
      })),
      ...recentLogins.flatMap((user) => user.lastLoginAt ? [{
        id: `signin-${user.id}-${user.lastLoginAt.getTime()}`,
        type: "signin" as const,
        firstName: publicFirstName(user.fullName),
        occurredAt: user.lastLoginAt.toISOString(),
      }] : []),
      ...deposits.flatMap((deposit) => deposit.completedAt ? [{
        id: `deposit-${deposit.id}-${deposit.completedAt.getTime()}`,
        type: "deposit" as const,
        firstName: publicFirstName(deposit.user.fullName),
        amount: Math.round(deposit.amount * 100) / 100,
        occurredAt: deposit.completedAt.toISOString(),
      }] : []),
      ...withdrawals.flatMap((withdrawal) => withdrawal.completedAt ? [{
        id: `withdrawal-${withdrawal.id}-${withdrawal.completedAt.getTime()}`,
        type: "withdrawal" as const,
        firstName: publicFirstName(withdrawal.user.fullName),
        amount: Math.round(withdrawal.amount * 100) / 100,
        occurredAt: withdrawal.completedAt.toISOString(),
      }] : []),
    ]
      .sort((a, b) => new Date(b.occurredAt).getTime() - new Date(a.occurredAt).getTime())
      .slice(0, 20);

    return NextResponse.json(
      { activity },
      { headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  } catch (error) {
    console.error("Public activity error:", error);
    return NextResponse.json(
      { activity: [] },
      { headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  }
}
