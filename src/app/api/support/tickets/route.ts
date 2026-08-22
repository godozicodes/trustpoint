import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/user-auth";

const ACTIVE_STATUSES = ["open", "assigned"];

export async function GET(req: NextRequest) {
  const auth = await requireUser(req);
  if ("error" in auth) return auth.error;

  const ticket = await prisma.supportTicket.findFirst({
    where: {
      userId: auth.user.id,
      status: { in: ACTIVE_STATUSES },
    },
    orderBy: { updatedAt: "desc" },
    include: {
      messages: { orderBy: { createdAt: "asc" } },
    },
  });

  return NextResponse.json({ ticket });
}

export async function POST(req: NextRequest) {
  const auth = await requireUser(req);
  if ("error" in auth) return auth.error;

  const body = await req.json().catch(() => null);
  const content = typeof body?.message === "string" ? body.message.trim() : "";

  if (!content || content.length > 2000) {
    return NextResponse.json(
      { error: "Message must be between 1 and 2000 characters." },
      { status: 400 }
    );
  }

  let ticket = await prisma.supportTicket.findFirst({
    where: {
      userId: auth.user.id,
      status: { in: ACTIVE_STATUSES },
    },
    orderBy: { updatedAt: "desc" },
  });

  if (!ticket) {
    ticket = await prisma.supportTicket.create({
      data: {
        userId: auth.user.id,
        subject: content.slice(0, 80),
        status: "open",
        priority: "normal",
      },
    });
  }

  await prisma.chatMessage.create({
    data: {
      ticketId: ticket.id,
      userId: auth.user.id,
      sender: "user",
      content,
      isAi: false,
    },
  });

  await prisma.supportTicket.update({
    where: { id: ticket.id },
    data: { updatedAt: new Date(), status: ticket.status === "resolved" ? "open" : ticket.status },
  });

  const updated = await prisma.supportTicket.findUnique({
    where: { id: ticket.id },
    include: {
      messages: { orderBy: { createdAt: "asc" } },
    },
  });

  return NextResponse.json({ ticket: updated }, { status: 201 });
}
