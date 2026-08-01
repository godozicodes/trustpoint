import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/user-auth";

export async function GET(req: NextRequest) {
  const result = await requireUser(req);
  if ("error" in result && result.error) return result.error;
  const { user } = result;

  const [deposits, withdrawals, trades, depositTotal, withdrawalTotal] = await Promise.all([
    prisma.deposit.findMany({
      where: { userId: user.id },
      include: { method: { select: { name: true, symbol: true } } },
      orderBy: { createdAt: "desc" },
      take: 8,
    }),
    prisma.withdrawal.findMany({
      where: { userId: user.id },
      include: { method: { select: { name: true, symbol: true } } },
      orderBy: { createdAt: "desc" },
      take: 8,
    }),
    prisma.trade.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 8 }),
    prisma.deposit.aggregate({ where: { userId: user.id, status: "completed" }, _sum: { amount: true } }),
    prisma.withdrawal.aggregate({ where: { userId: user.id, status: "completed" }, _sum: { amount: true } }),
  ]);

  return NextResponse.json({
    user: { fullName: user.fullName, email: user.email, balance: user.balance },
    totals: {
      completedDeposits: depositTotal._sum.amount || 0,
      completedWithdrawals: withdrawalTotal._sum.amount || 0,
    },
    deposits,
    withdrawals,
    trades,
  });
}
