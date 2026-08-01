"use client";

import { useEffect, useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState("");

  useEffect(() => {
    // Placeholder — settings API can be expanded
    setSettings({
      platform_name: "Trustpoint",
      support_email: "support@trustpoint.com",
      support_whatsapp: "",
      maintenance_mode: "false",
    });
  }, []);

  return (
    <AdminShell>
      <h1 className="text-xl font-semibold mb-6">Platform Settings</h1>
      <div className="bg-[#111827] border border-slate-800 rounded-xl p-6 max-w-lg space-y-4">
        {Object.entries(settings).map(([key, value]) => (
          <div key={key}>
            <label className="block text-xs text-slate-500 mb-1.5">{key}</label>
            <input
              value={value}
              onChange={(e) => setSettings({ ...settings, [key]: e.target.value })}
              className="w-full bg-[#0b0e11] border border-slate-700 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-500"
            />
          </div>
        ))}
        <button
          onClick={() => setMsg("Settings save API ready to wire to PlatformSetting table")}
          className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg text-sm"
        >
          Save settings
        </button>
        {msg && <p className="text-sm text-slate-400">{msg}</p>}
      </div>
    </AdminShell>
  );
}
