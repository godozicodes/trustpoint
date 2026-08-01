import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin-auth";

export async function GET(req: NextRequest) {
  const result = await requireAdmin(req);
  if ("error" in result && result.error) return result.error;

  const [
    totalUsers,
    activeUsers,
    totalDeposits,
    completedDeposits,
    totalWithdrawals,
    pendingWithdrawals,
    depositSum,
    withdrawalSum,
    recentUsers,
    recentDeposits,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { isActive: true } }),
    prisma.deposit.count(),
    prisma.deposit.count({ where: { status: "completed" } }),
    prisma.withdrawal.count(),
    prisma.withdrawal.count({ where: { status: "pending" } }),
    prisma.deposit.aggregate({ where: { status: "completed" }, _sum: { amount: true } }),
    prisma.withdrawal.aggregate({ where: { status: "completed" }, _sum: { amount: true } }),
    prisma.user.findMany({ take: 5, orderBy: { createdAt: "desc" }, select: { id: true, fullName: true, email: true, createdAt: true } }),
    prisma.deposit.findMany({
      take: 5,
      orderBy: { createdAt: "desc" },
      include: { user: { select: { email: true, fullName: true } }, method: { select: { name: true } } },
    }),
  ]);

  return NextResponse.json({
    totalUsers,
    activeUsers,
    totalDeposits,
    completedDeposits,
    totalWithdrawals,
    pendingWithdrawals,
    totalDepositVolume: depositSum._sum.amount || 0,
    totalWithdrawalVolume: withdrawalSum._sum.amount || 0,
    recentUsers,
    recentDeposits,
  });
}
