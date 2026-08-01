import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const methods = await prisma.withdrawalMethod.findMany({
    where: { isEnabled: true },
    orderBy: { sortOrder: "asc" },
    select: {
      id: true,
      name: true,
      slug: true,
      network: true,
      symbol: true,
      minAmount: true,
      fee: true,
      feeType: true,
      processingTime: true,
    },
  });
  return NextResponse.json({ methods });
}
