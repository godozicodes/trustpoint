"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";

type SupportConfig = {
  enabled: boolean;
  welcomeMessage: string;
  supportEmail: string;
  supportTelegram: string;
};

export default function AdminSupportPage() {
  const [config, setConfig] = useState<SupportConfig | null>(null);

  useEffect(() => {
    fetch("/api/support/config", { cache: "no-store" })
      .then((response) => response.ok ? response.json() : null)
      .then(setConfig)
      .catch(() => null);
  }, []);

  const handoffReady = Boolean(config?.supportEmail || config?.supportTelegram);

  return (
    <AdminShell>
      <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-xl font-semibold mb-2">Customer Care</h1>
          <p className="text-sm text-slate-500">Monitor the website support setup and configure human handoff contacts.</p>
        </div>
        <Link href="/admin/settings" className="w-fit rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-500">Edit contact settings</Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-800 bg-[#111827] p-5">
          <div className="mb-3 flex items-center justify-between gap-3">
            <h2 className="font-medium">Website assistant</h2>
            <span className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${config?.enabled !== false ? "bg-emerald-500/10 text-emerald-400" : "bg-red-500/10 text-red-400"}`}>{config?.enabled !== false ? "Active" : "Disabled"}</span>
          </div>
          <p className="text-sm leading-relaxed text-slate-500">The customer-care widget answers common deposit, withdrawal and account-access questions from every website page.</p>
          <p className="mt-3 rounded-lg bg-slate-950 px-3 py-2 text-xs text-slate-400">{config?.welcomeMessage || "Loading welcome message…"}</p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#111827] p-5">
          <div className="mb-3 flex items-center justify-between gap-3">
            <h2 className="font-medium">Human handoff</h2>
            <span className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${handoffReady ? "bg-emerald-500/10 text-emerald-400" : "bg-amber-500/10 text-amber-400"}`}>{handoffReady ? "Ready" : "Needs contact"}</span>
          </div>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between gap-4"><span className="text-slate-500">Telegram</span><span className="truncate text-slate-300">{config?.supportTelegram || "Not configured"}</span></div>
            <div className="flex justify-between gap-4"><span className="text-slate-500">Email</span><span className="truncate text-slate-300">{config?.supportEmail || "Not configured"}</span></div>
          </div>
          {!handoffReady && <p className="mt-4 text-xs leading-relaxed text-amber-400">Add your real Telegram username/link or support email in Platform Settings. No placeholder contact will be shown to users.</p>}
        </div>
      </div>

      <div className="mt-4 rounded-xl border border-blue-500/20 bg-blue-500/5 p-4 text-sm text-slate-400">
        PayPal now opens this customer-care widget so the user can request the current payment instructions before sending funds.
      </div>
    </AdminShell>
  );
}
