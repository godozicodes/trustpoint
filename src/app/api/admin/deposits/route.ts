import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin, logAdminActivity } from "@/lib/admin-auth";

export async function GET(req: NextRequest) {
  const result = await requireAdmin(req);
  if ("error" in result && result.error) return result.error;

  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");
  const page = Math.max(1, parseInt(searchParams.get("page") || "1"));
  const limit = Math.min(50, parseInt(searchParams.get("limit") || "20"));
  const skip = (page - 1) * limit;

  const where: Record<string, unknown> = {};
  if (status && status !== "all") where.status = status;

  const [deposits, total] = await Promise.all([
    prisma.deposit.findMany({
      where,
      include: {
        user: { select: { id: true, email: true, fullName: true, username: true } },
        method: { select: { name: true, symbol: true, network: true } },
      },
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
    }),
    prisma.deposit.count({ where }),
  ]);

  return NextResponse.json({ deposits, total, page, limit });
}

export async function PATCH(req: NextRequest) {
  const result = await requireAdmin(req);
  if ("error" in result && result.error) return result.error;
  const { admin } = result as { admin: { id: string } };

  const body = await req.json();
  const { id, status, adminNote } = body;
  if (!id || !status) {
    return NextResponse.json({ error: "id and status required" }, { status: 400 });
  }

  const allowed = ["pending", "confirming", "completed", "failed", "rejected"];
  if (!allowed.includes(status)) {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  }

  const deposit = await prisma.deposit.findUnique({ where: { id } });
  if (!deposit) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const updated = await prisma.$transaction(async (tx) => {
    const d = await tx.deposit.update({
      where: { id },
      data: {
        status,
        adminNote: adminNote ?? deposit.adminNote,
        completedAt: status === "completed" ? new Date() : deposit.completedAt,
      },
    });

    if (status === "completed" && deposit.status !== "completed") {
      await tx.user.update({
        where: { id: deposit.userId },
        data: { balance: { increment: deposit.amount } },
      });
    }

    return d;
  });

  await logAdminActivity(admin.id, "DEPOSIT_STATUS", `Deposit ${id} → ${status}`);
  return NextResponse.json({ deposit: updated });
}
