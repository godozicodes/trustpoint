import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { logAdminActivity, requireAdmin } from "@/lib/admin-auth";

const transitions: Record<string, string[]> = {
  pending: ["processing", "approved", "rejected"],
  processing: ["approved", "rejected"],
  approved: ["completed", "rejected"],
  rejected: [],
  completed: [],
};

export async function GET(req: NextRequest) {
  const result = await requireAdmin(req);
  if ("error" in result && result.error) return result.error;

  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");
  const where = status && status !== "all" ? { status } : {};
  const withdrawals = await prisma.withdrawal.findMany({
    where,
    include: {
      user: { select: { id: true, email: true, fullName: true, username: true } },
      method: { select: { name: true, symbol: true, network: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 100,
  });
  return NextResponse.json({ withdrawals });
}

export async function PATCH(req: NextRequest) {
  const result = await requireAdmin(req);
  if ("error" in result && result.error) return result.error;
  const { admin } = result;
  const body = await req.json();
  const id = String(body.id || "");
  const status = String(body.status || "");
  const adminNote = body.adminNote == null ? undefined : String(body.adminNote).slice(0, 500);
  const txid = body.txid == null ? undefined : String(body.txid).slice(0, 200);

  const existing = await prisma.withdrawal.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: "Withdrawal not found" }, { status: 404 });
  if (!(transitions[existing.status] || []).includes(status)) {
    return NextResponse.json(
      { error: `Cannot change ${existing.status} withdrawal to ${status}` },
      { status: 400 }
    );
  }

  const withdrawal = await prisma.$transaction(async (tx) => {
    const updated = await tx.withdrawal.update({
      where: { id },
      data: {
        status,
        adminNote: adminNote ?? existing.adminNote,
        txid: txid ?? existing.txid,
        processedBy: admin.id,
        completedAt: status === "completed" ? new Date() : existing.completedAt,
      },
    });
    if (status === "rejected") {
      await tx.user.update({
        where: { id: existing.userId },
        data: { balance: { increment: existing.amount } },
      });
    }
    return updated;
  });

  await logAdminActivity(admin.id, "WITHDRAWAL_STATUS", `Withdrawal ${id} → ${status}`);
  return NextResponse.json({ withdrawal });
}
