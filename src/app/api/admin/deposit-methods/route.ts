import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin, logAdminActivity } from "@/lib/admin-auth";

export async function GET(req: NextRequest) {
  const result = await requireAdmin(req);
  if ("error" in result && result.error) return result.error;

  const methods = await prisma.depositMethod.findMany({
    orderBy: { sortOrder: "asc" },
  });
  return NextResponse.json({ methods });
}

export async function POST(req: NextRequest) {
  const result = await requireAdmin(req);
  if ("error" in result && result.error) return result.error;
  const { admin } = result as { admin: { id: string } };

  const body = await req.json();
  const { name, slug, network, symbol, minDeposit, confirmationTime, description, isRecommended, sortOrder } = body;

  if (!name || !slug || !symbol) {
    return NextResponse.json({ error: "name, slug, symbol required" }, { status: 400 });
  }

  const method = await prisma.depositMethod.create({
    data: {
      name,
      slug: String(slug).toLowerCase().replace(/\s+/g, "-"),
      network: network || null,
      symbol,
      walletAddress: null, // Admin must set separately
      minDeposit: Number(minDeposit) || 10,
      confirmationTime: confirmationTime || "1-3 confirmations",
      description: description || null,
      isRecommended: Boolean(isRecommended),
      sortOrder: Number(sortOrder) || 0,
      isEnabled: true,
    },
  });

  await logAdminActivity(admin.id, "DEPOSIT_METHOD_CREATE", method.slug);
  return NextResponse.json({ method });
}

export async function PATCH(req: NextRequest) {
  const result = await requireAdmin(req);
  if ("error" in result && result.error) return result.error;
  const { admin } = result as { admin: { id: string } };

  const body = await req.json();
  const { id, ...data } = body;
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });

  // Only allow specific fields
  const allowed: Record<string, unknown> = {};
  if (data.walletAddress !== undefined) allowed.walletAddress = data.walletAddress ? String(data.walletAddress).trim() : null;
  if (data.minDeposit !== undefined) allowed.minDeposit = Number(data.minDeposit);
  if (data.confirmationTime !== undefined) allowed.confirmationTime = String(data.confirmationTime);
  if (data.isEnabled !== undefined) allowed.isEnabled = Boolean(data.isEnabled);
  if (data.isRecommended !== undefined) allowed.isRecommended = Boolean(data.isRecommended);
  if (data.description !== undefined) allowed.description = data.description;
  if (data.name !== undefined) allowed.name = data.name;
  if (data.network !== undefined) allowed.network = data.network;
  if (data.sortOrder !== undefined) allowed.sortOrder = Number(data.sortOrder);

  const method = await prisma.depositMethod.update({
    where: { id },
    data: allowed,
  });

  await logAdminActivity(admin.id, "DEPOSIT_METHOD_UPDATE", `${method.slug} fields: ${Object.keys(allowed).join(",")}`);
  return NextResponse.json({ method });
}
