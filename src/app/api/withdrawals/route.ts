import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/user-auth";
import { withdrawalMethodBySlug } from "@/lib/withdrawal-methods";

const withdrawalSchema = z.object({
  methodId: z.string().min(1),
  amount: z.coerce.number().positive().finite(),
  destination: z.string().trim().min(3).max(500),
  memo: z.string().trim().max(150).optional().default(""),
});

export async function GET(req: NextRequest) {
  const result = await requireUser(req);
  if ("error" in result && result.error) return result.error;
  const withdrawals = await prisma.withdrawal.findMany({
    where: { userId: result.user.id },
    include: { method: { select: { name: true, symbol: true, network: true } } },
    orderBy: { createdAt: "desc" },
    take: 50,
  });
  return NextResponse.json({ withdrawals, balance: result.user.balance });
}

export async function POST(req: NextRequest) {
  const result = await requireUser(req);
  if ("error" in result && result.error) return result.error;
  const parsed = withdrawalSchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: "Enter valid withdrawal details" }, { status: 400 });

  const method = await prisma.withdrawalMethod.findFirst({ where: { id: parsed.data.methodId, isEnabled: true } });
  const definition = method ? withdrawalMethodBySlug.get(method.slug) : undefined;
  if (!method || !definition) return NextResponse.json({ error: "Withdrawal method unavailable" }, { status: 404 });
  if (definition.memoRequired && !parsed.data.memo) {
    return NextResponse.json({ error: `A memo/tag is required for ${method.name} on ${method.network}` }, { status: 400 });
  }
  if (parsed.data.amount < method.minAmount) {
    return NextResponse.json({ error: `Minimum withdrawal for ${method.name} is $${method.minAmount}` }, { status: 400 });
  }

  const fee = method.feeType === "percent" ? (parsed.data.amount * method.fee) / 100 : method.fee;
  const netAmount = parsed.data.amount - fee;
  if (netAmount <= 0) return NextResponse.json({ error: "Withdrawal amount must be greater than the fee" }, { status: 400 });
  const destination = parsed.data.memo
    ? `${parsed.data.destination}\nMemo/tag: ${parsed.data.memo}`
    : parsed.data.destination;

  try {
    const withdrawal = await prisma.$transaction(async (tx) => {
      const user = await tx.user.findUnique({ where: { id: result.user.id } });
      if (!user || user.balance < parsed.data.amount) throw new Error("INSUFFICIENT_BALANCE");
      await tx.user.update({ where: { id: user.id }, data: { balance: { decrement: parsed.data.amount } } });
      return tx.withdrawal.create({
        data: { userId: user.id, methodId: method.id, amount: parsed.data.amount, fee, netAmount, destination, status: "pending" },
        include: { method: { select: { name: true, symbol: true, network: true } } },
      });
    });
    return NextResponse.json({ withdrawal }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message === "INSUFFICIENT_BALANCE") {
      return NextResponse.json({ error: "Insufficient available balance" }, { status: 400 });
    }
    console.error("Withdrawal error:", error);
    return NextResponse.json({ error: "Could not submit withdrawal" }, { status: 500 });
  }
}
