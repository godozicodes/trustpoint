import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin, logAdminActivity } from "@/lib/admin-auth";

const VISIBLE_STATUSES = ["open", "assigned"];
const ALLOWED_STATUSES = new Set(["open", "assigned", "resolved", "closed"]);

export async function GET(req: NextRequest) {
  const auth = await requireAdmin(req);
  if ("error" in auth) return auth.error;

  const tickets = await prisma.supportTicket.findMany({
    where: { status: { in: VISIBLE_STATUSES } },
    orderBy: { updatedAt: "desc" },
    take: 100,
    include: {
      user: {
        select: {
          id: true,
          fullName: true,
          username: true,
          email: true,
        },
      },
      messages: { orderBy: { createdAt: "asc" } },
    },
  });

  return NextResponse.json({ tickets });
}

export async function POST(req: NextRequest) {
  const auth = await requireAdmin(req);
  if ("error" in auth) return auth.error;

  const body = await req.json().catch(() => null);
  const ticketId = typeof body?.ticketId === "string" ? body.ticketId : "";
  const content = typeof body?.message === "string" ? body.message.trim() : "";

  if (!ticketId || !content || content.length > 2000) {
    return NextResponse.json(
      { error: "Ticket and a message between 1 and 2000 characters are required." },
      { status: 400 }
    );
  }

  const ticket = await prisma.supportTicket.findUnique({ where: { id: ticketId } });
  if (!ticket) {
    return NextResponse.json({ error: "Ticket not found." }, { status: 404 });
  }

  await prisma.chatMessage.create({
    data: {
      ticketId,
      sender: "agent",
      content,
      isAi: false,
    },
  });

  await prisma.supportTicket.update({
    where: { id: ticketId },
    data: { status: "assigned", updatedAt: new Date() },
  });

  await logAdminActivity(auth.admin.id, "support_reply", `Replied to support ticket ${ticketId}`);

  return NextResponse.json({ ok: true });
}

export async function PATCH(req: NextRequest) {
  const auth = await requireAdmin(req);
  if ("error" in auth) return auth.error;

  const body = await req.json().catch(() => null);
  const ticketId = typeof body?.ticketId === "string" ? body.ticketId : "";
  const status = typeof body?.status === "string" ? body.status : "";

  if (!ticketId || !ALLOWED_STATUSES.has(status)) {
    return NextResponse.json({ error: "Invalid ticket or status." }, { status: 400 });
  }

  const ticket = await prisma.supportTicket.findUnique({ where: { id: ticketId } });
  if (!ticket) {
    return NextResponse.json({ error: "Ticket not found." }, { status: 404 });
  }

  await prisma.supportTicket.update({
    where: { id: ticketId },
    data: { status, updatedAt: new Date() },
  });

  await logAdminActivity(auth.admin.id, "support_status", `Set support ticket ${ticketId} to ${status}`);

  return NextResponse.json({ ok: true });
}
