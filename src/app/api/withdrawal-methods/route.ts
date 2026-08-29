import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withdrawalMethodBySlug } from "@/lib/withdrawal-methods";

export async function GET() {
  const storedMethods = await prisma.withdrawalMethod.findMany({
    where: { isEnabled: true, slug: { in: [...withdrawalMethodBySlug.keys()] } },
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

  const methods = storedMethods.map((method) => {
    const definition = withdrawalMethodBySlug.get(method.slug)!;
    return {
      ...method,
      kind: definition.kind,
      destinationLabel: definition.destinationLabel,
      destinationPlaceholder: definition.destinationPlaceholder,
      memoLabel: definition.memoLabel ?? null,
      memoRequired: definition.memoRequired ?? false,
    };
  });

  return NextResponse.json({ methods });
}
