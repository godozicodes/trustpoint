"use client";

import { useEffect, useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";

const labels: Record<string, string> = {
  platform_name: "Platform name",
  support_email: "Support email",
  support_telegram: "Support Telegram username or link",
  maintenance_mode: "Maintenance mode (true/false)",
  min_trade_amount: "Minimum trade amount",
  copy_trading_master_name: "Copy trading master name",
  copy_trading_bybit_url: "Bybit Master Trader public URL",
  copy_trading_enabled: "Copy trading enabled (true/false)",
};

const helperText: Record<string, string> = {
  copy_trading_bybit_url: "Paste the public Bybit TrustPointFX strategy/profile link here after the Master Trader account is live.",
  copy_trading_enabled: "Keep this true to show the copy-trading page. The live handoff stays disabled until a valid Bybit URL is added.",
};

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/admin/settings")
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Could not load settings");
        return data;
      })
      .then((data) => setSettings(data.settings || {}))
      .catch((err) => setError(err.message));
  }, []);

  const save = async () => {
    setSaving(true);
    setMessage("");
    setError("");
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ settings }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not save settings");
      setMessage("Settings saved.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save settings");
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminShell>
      <h1 className="text-xl font-semibold mb-2">Platform Settings</h1>
      <p className="text-sm text-slate-500 mb-6">
        These values are stored in the database and used by platform services.
      </p>
      <div className="bg-[#111827] border border-slate-800 rounded-xl p-6 max-w-2xl space-y-4">
        {Object.entries(settings).map(([key, value]) => (
          <div key={key}>
            <label className="block text-xs text-slate-500 mb-1.5">{labels[key] || key}</label>
            <input
              value={value}
              onChange={(event) => setSettings({ ...settings, [key]: event.target.value })}
              className="w-full bg-[#0b0e11] border border-slate-700 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-500"
            />
            {helperText[key] && <p className="mt-1.5 text-[11px] leading-relaxed text-slate-600">{helperText[key]}</p>}
          </div>
        ))}
        <button
          onClick={save}
          disabled={saving}
          className="bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white px-4 py-2 rounded-lg text-sm"
        >
          {saving ? "Saving…" : "Save settings"}
        </button>
        {message && <p className="text-sm text-emerald-400">{message}</p>}
        {error && <p className="text-sm text-red-400">{error}</p>}
      </div>
    </AdminShell>
  );
}
