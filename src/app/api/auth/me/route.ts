import { NextRequest, NextResponse } from "next/server";
import { requireUser } from "@/lib/user-auth";

export async function GET(req: NextRequest) {
  const result = await requireUser(req);
  if ("error" in result && result.error) return result.error;
  const { user } = result;

  return NextResponse.json({
    user: {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      username: user.username,
      balance: user.balance,
      country: user.country,
    },
  });
}
