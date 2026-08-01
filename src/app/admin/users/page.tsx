"use client";

import { useEffect, useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";

type User = {
  id: string;
  email: string;
  phone: string | null;
  country: string | null;
  fullName: string;
  username: string | null;
  isVerified: boolean;
  isActive: boolean;
  balance: number;
  createdAt: string;
  lastLoginAt: string | null;
  _count: { deposits: number; withdrawals: number; trades: number };
};

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("all");
  const [total, setTotal] = useState(0);
  const [editing, setEditing] = useState<User | null>(null);
  const [adjustment, setAdjustment] = useState("");
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");

  const load = () => {
    const params = new URLSearchParams({ q, status, limit: "50" });
    fetch(`/api/admin/users?${params}`)
      .then((r) => r.json())
      .then((d) => {
        setUsers(d.users || []);
        setTotal(d.total || 0);
      });
  };

  useEffect(() => {
    load();
  }, [status]);

  const toggleActive = async (u: User) => {
    await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: u.id, isActive: !u.isActive }),
    });
    load();
  };

  const adjustBalance = async () => {
    if (!editing) return;
    setError("");
    const response = await fetch("/api/admin/users", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ userId: editing.id, balanceAdjustment: Number(adjustment), reason }) });
    const data = await response.json();
    if (!response.ok) return setError(data.error || "Could not save adjustment");
    setEditing(null); setAdjustment(""); setReason(""); load();
  };

  return (
    <AdminShell>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-xl font-semibold">Users</h1>
          <p className="text-sm text-slate-500">{total} total</p>
        </div>
        <div className="flex gap-2">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && load()}
            placeholder="Search email, name, username…"
            className="bg-[#111827] border border-slate-700 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-500 w-56"
          />
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="bg-[#111827] border border-slate-700 rounded-lg px-3 py-2 text-sm outline-none"
          >
            <option value="all">All</option>
            <option value="active">Active</option>
            <option value="disabled">Disabled</option>
          </select>
          <button
            onClick={load}
            className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg text-sm"
          >
            Search
          </button>
        </div>
      </div>

      <div className="bg-[#111827] border border-slate-800 rounded-xl overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-slate-500 border-b border-slate-800">
              <th className="px-4 py-3 font-medium">User</th>
              <th className="px-4 py-3 font-medium">Country</th>
              <th className="px-4 py-3 font-medium">Balance</th>
              <th className="px-4 py-3 font-medium">Activity</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Joined</th>
              <th className="px-4 py-3 font-medium"></th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-b border-slate-800/50">
                <td className="px-4 py-3">
                  <div className="font-medium">{u.fullName}</div>
                  <div className="text-xs text-slate-500">{u.email}</div>
                  {u.username && <div className="text-xs text-slate-600">@{u.username}</div>}
                </td>
                <td className="px-4 py-3 text-slate-400">{u.country || "—"}</td>
                <td className="px-4 py-3 font-mono">${u.balance.toLocaleString()}</td>
                <td className="px-4 py-3 text-xs text-slate-500">
                  {u._count.deposits} dep · {u._count.withdrawals} wd · {u._count.trades} trades
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`text-xs px-2 py-1 rounded ${
                      u.isActive ? "bg-emerald-500/20 text-emerald-400" : "bg-red-500/20 text-red-400"
                    }`}
                  >
                    {u.isActive ? "Active" : "Disabled"}
                  </span>
                </td>
                <td className="px-4 py-3 text-xs text-slate-500">
                  {new Date(u.createdAt).toLocaleDateString()}
                </td>
                <td className="px-4 py-3">
                  <div className="flex flex-col items-start gap-2"><button onClick={() => { setEditing(u); setError(""); }} className="text-xs text-emerald-400 hover:underline">Adjust balance</button><button
                    onClick={() => toggleActive(u)}
                    className="text-xs text-blue-400 hover:underline"
                  >
                    {u.isActive ? "Disable" : "Enable"}
                  </button></div>
                </td>
              </tr>
            ))}
            {users.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                  No users found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {editing && <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"><div className="w-full max-w-md rounded-2xl border border-slate-700 bg-[#111827] p-6"><h2 className="text-lg font-semibold">Audited balance adjustment</h2><p className="mt-1 text-xs text-slate-400">{editing.fullName} · Current balance ${editing.balance.toLocaleString()}</p><label className="mt-5 block text-xs text-slate-400">Amount (use a negative number to deduct)</label><input value={adjustment} onChange={(e) => setAdjustment(e.target.value)} type="number" step="0.01" className="mt-2 w-full rounded-lg border border-slate-700 bg-[#0b0e11] px-3 py-3 outline-none focus:border-blue-500" /><label className="mt-4 block text-xs text-slate-400">Reason shown in the admin audit log</label><textarea value={reason} onChange={(e) => setReason(e.target.value)} className="mt-2 min-h-24 w-full rounded-lg border border-slate-700 bg-[#0b0e11] px-3 py-3 outline-none focus:border-blue-500" />{error && <p className="mt-3 text-sm text-red-400">{error}</p>}<div className="mt-5 flex justify-end gap-3"><button onClick={() => setEditing(null)} className="rounded-lg border border-slate-700 px-4 py-2 text-sm">Cancel</button><button onClick={adjustBalance} className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold">Save adjustment</button></div></div></div>}
    </AdminShell>
  );
}
