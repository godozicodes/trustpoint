import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const PLACEHOLDER_EMAILS = new Set(["support@trustpoint.com"]);

export async function GET() {
  const [settings, chat] = await Promise.all([
    prisma.platformSetting.findMany({
      where: { key: { in: ["support_email", "support_telegram"] } },
      select: { key: true, value: true },
    }),
    prisma.aiChatSetting.findUnique({ where: { id: "default" } }),
  ]);

  const values = Object.fromEntries(settings.map((setting) => [setting.key, setting.value.trim()]));
  const storedEmail = values.support_email || "";

  return NextResponse.json(
    {
      enabled: chat?.isEnabled ?? true,
      welcomeMessage: chat?.welcomeMessage || "Hi! How can Trustpoint customer care help?",
      supportEmail: PLACEHOLDER_EMAILS.has(storedEmail.toLowerCase()) ? "" : storedEmail,
      supportTelegram: values.support_telegram || "",
    },
    { headers: { "Cache-Control": "no-store, max-age=0" } }
  );
}
