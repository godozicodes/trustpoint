"use client";

import { useEffect, useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";

type Method = {
  id: string;
  name: string;
  slug: string;
  network: string | null;
  symbol: string;
  walletAddress: string | null;
  minDeposit: number;
  confirmationTime: string;
  isEnabled: boolean;
  isRecommended: boolean;
  description: string | null;
};

export default function AdminDepositMethodsPage() {
  const [methods, setMethods] = useState<Method[]>([]);
  const [editing, setEditing] = useState<Method | null>(null);
  const [walletInput, setWalletInput] = useState("");
  const [minInput, setMinInput] = useState("");
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  const load = () => {
    fetch("/api/admin/deposit-methods")
      .then((r) => r.json())
      .then((d) => setMethods(d.methods || []));
  };

  useEffect(() => {
    load();
  }, []);

  const openEdit = (m: Method) => {
    setEditing(m);
    setWalletInput(m.walletAddress || "");
    setMinInput(String(m.minDeposit));
    setMsg("");
  };

  const save = async () => {
    if (!editing) return;
    setSaving(true);
    setMsg("");
    try {
      const res = await fetch("/api/admin/deposit-methods", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editing.id,
          walletAddress: walletInput.trim() || null,
          minDeposit: Number(minInput) || 10,
        }),
      });
      if (!res.ok) throw new Error("Save failed");
      setMsg("Saved");
      setEditing(null);
      load();
    } catch {
      setMsg("Error saving");
    }
    setSaving(false);
  };

  const toggleEnabled = async (m: Method) => {
    await fetch("/api/admin/deposit-methods", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: m.id, isEnabled: !m.isEnabled }),
    });
    load();
  };

  return (
    <AdminShell>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-semibold">Deposit Methods</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Set wallet addresses here. Never hardcode them in the frontend.
          </p>
        </div>
      </div>

      {msg && <div className="mb-4 text-sm text-emerald-400">{msg}</div>}

      <div className="bg-[#111827] border border-slate-800 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-slate-500 border-b border-slate-800">
              <th className="px-4 py-3 font-medium">Method</th>
              <th className="px-4 py-3 font-medium">Network</th>
              <th className="px-4 py-3 font-medium">Wallet Address</th>
              <th className="px-4 py-3 font-medium">Min</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium"></th>
            </tr>
          </thead>
          <tbody>
            {methods.map((m) => (
              <tr key={m.id} className="border-b border-slate-800/50">
                <td className="px-4 py-3">
                  <div className="font-medium">{m.name}</div>
                  {m.isRecommended && (
                    <span className="text-xs text-amber-400">Recommended</span>
                  )}
                </td>
                <td className="px-4 py-3 text-slate-400">{m.network || "—"}</td>
                <td className="px-4 py-3 font-mono text-xs max-w-[200px] truncate">
                  {m.walletAddress ? (
                    <span className="text-emerald-400">{m.walletAddress}</span>
                  ) : (
                    <span className="text-amber-500">Not configured</span>
                  )}
                </td>
                <td className="px-4 py-3 font-mono">${m.minDeposit}</td>
                <td className="px-4 py-3">
                  <button
                    onClick={() => toggleEnabled(m)}
                    className={`text-xs px-2 py-1 rounded ${
                      m.isEnabled
                        ? "bg-emerald-500/20 text-emerald-400"
                        : "bg-slate-700 text-slate-400"
                    }`}
                  >
                    {m.isEnabled ? "Enabled" : "Disabled"}
                  </button>
                </td>
                <td className="px-4 py-3">
                  <button
                    onClick={() => openEdit(m)}
                    className="text-blue-400 hover:underline text-xs"
                  >
                    Edit
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editing && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-[#111827] border border-slate-700 rounded-2xl p-6 w-full max-w-md space-y-4">
            <h2 className="font-semibold text-lg">Edit {editing.name}</h2>
            <div>
              <label className="block text-xs text-slate-500 mb-1.5">
                Wallet Address (you paste this — never auto-generated)
              </label>
              <input
                value={walletInput}
                onChange={(e) => setWalletInput(e.target.value)}
                placeholder="Paste wallet address from your wallet"
                className="w-full bg-[#0b0e11] border border-slate-700 rounded-lg px-3 py-2.5 text-sm font-mono outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-500 mb-1.5">Minimum Deposit (USD)</label>
              <input
                type="number"
                value={minInput}
                onChange={(e) => setMinInput(e.target.value)}
                className="w-full bg-[#0b0e11] border border-slate-700 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500"
              />
            </div>
            <div className="flex gap-2 pt-2">
              <button
                onClick={save}
                disabled={saving}
                className="flex-1 bg-blue-600 hover:bg-blue-500 text-white py-2.5 rounded-lg text-sm font-medium disabled:opacity-50"
              >
                {saving ? "Saving…" : "Save"}
              </button>
              <button
                onClick={() => setEditing(null)}
                className="px-4 py-2.5 border border-slate-700 rounded-lg text-sm text-slate-400 hover:text-white"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
