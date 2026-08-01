import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// Public endpoint — never returns full internal notes, only what users need
export async function GET() {
  const methods = await prisma.depositMethod.findMany({
    where: { isEnabled: true },
    orderBy: [{ isRecommended: "desc" }, { sortOrder: "asc" }],
    select: {
      id: true,
      name: true,
      slug: true,
      network: true,
      symbol: true,
      minDeposit: true,
      confirmationTime: true,
      isRecommended: true,
      description: true,
      logoUrl: true,
      // walletAddress is NOT returned in the list — only on deposit detail after user selects
      walletAddress: true, // We need it for QR; frontend must not hardcode. Still fetched from DB.
    },
  });

  return NextResponse.json({ methods });
}
