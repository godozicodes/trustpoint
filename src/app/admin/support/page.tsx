"use client";

import { AdminShell } from "@/components/admin/AdminShell";

export default function AdminSupportPage() {
  return (
    <AdminShell>
      <h1 className="text-xl font-semibold mb-2">Support</h1>
      <p className="text-sm text-slate-500 mb-6">
        Manage support workers, AI chat settings, and live conversations.
      </p>
      <div className="grid sm:grid-cols-2 gap-4">
        <div className="bg-[#111827] border border-slate-800 rounded-xl p-5">
          <h2 className="font-medium mb-2">AI Live Chat</h2>
          <p className="text-sm text-slate-500 mb-3">
            System prompt, welcome message, and handoff keywords are stored in AiChatSetting.
            Users chat with AI first; keywords trigger handoff to human agents.
          </p>
          <div className="text-xs text-slate-600">Schema + model ready</div>
        </div>
        <div className="bg-[#111827] border border-slate-800 rounded-xl p-5">
          <h2 className="font-medium mb-2">Support Workers</h2>
          <p className="text-sm text-slate-500 mb-3">
            Add agents, assign tickets, enable/disable workers. WhatsApp and email contacts
            configurable from settings.
          </p>
          <div className="text-xs text-slate-600">SupportWorker + SupportTicket models ready</div>
        </div>
      </div>
    </AdminShell>
  );
}
