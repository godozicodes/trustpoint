import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/user-auth";

const depositSchema = z.object({
  methodId: z.string().min(1),
  amount: z.coerce.number().positive().finite(),
  txid: z.string().trim().max(200).optional(),
});

export async function GET(req: NextRequest) {
  const result = await requireUser(req);
  if ("error" in result && result.error) return result.error;

  const deposits = await prisma.deposit.findMany({
    where: { userId: result.user.id },
    include: { method: { select: { name: true, symbol: true, network: true } } },
    orderBy: { createdAt: "desc" },
    take: 50,
  });
  return NextResponse.json({ deposits });
}

export async function POST(req: NextRequest) {
  const result = await requireUser(req);
  if ("error" in result && result.error) return result.error;

  const parsed = depositSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Enter a valid deposit amount and method" }, { status: 400 });
  }

  const method = await prisma.depositMethod.findFirst({
    where: { id: parsed.data.methodId, isEnabled: true },
  });
  if (!method) return NextResponse.json({ error: "Deposit method unavailable" }, { status: 404 });
  if (parsed.data.amount < method.minDeposit) {
    return NextResponse.json(
      { error: `Minimum deposit for ${method.name} is $${method.minDeposit}` },
      { status: 400 }
    );
  }
  if (method.slug !== "paypal" && !method.walletAddress) {
    return NextResponse.json({ error: "This deposit address is not configured yet" }, { status: 400 });
  }

  const deposit = await prisma.deposit.create({
    data: {
      userId: result.user.id,
      methodId: method.id,
      amount: parsed.data.amount,
      txid: parsed.data.txid || null,
      walletAddressUsed: method.walletAddress,
      status: "pending",
    },
    include: { method: { select: { name: true, symbol: true, network: true } } },
  });
  return NextResponse.json({ deposit }, { status: 201 });
}
