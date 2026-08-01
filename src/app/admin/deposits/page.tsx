"use client";

import { useEffect, useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";

type Deposit = {
  id: string;
  amount: number;
  txid: string | null;
  status: string;
  adminNote: string | null;
  createdAt: string;
  user: { id: string; email: string; fullName: string; username: string | null };
  method: { name: string; symbol: string; network: string | null };
};

export default function AdminDepositsPage() {
  const [deposits, setDeposits] = useState<Deposit[]>([]);
  const [status, setStatus] = useState("all");

  const load = () => {
    fetch(`/api/admin/deposits?status=${status}&limit=50`)
      .then((r) => r.json())
      .then((d) => setDeposits(d.deposits || []));
  };

  useEffect(() => {
    load();
  }, [status]);

  const updateStatus = async (id: string, newStatus: string) => {
    await fetch("/api/admin/deposits", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status: newStatus }),
    });
    load();
  };

  return (
    <AdminShell>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-semibold">Deposits</h1>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="bg-[#111827] border border-slate-700 rounded-lg px-3 py-2 text-sm"
        >
          <option value="all">All</option>
          <option value="pending">Pending</option>
          <option value="confirming">Confirming</option>
          <option value="completed">Completed</option>
          <option value="rejected">Rejected</option>
          <option value="failed">Failed</option>
        </select>
      </div>

      <div className="bg-[#111827] border border-slate-800 rounded-xl overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-slate-500 border-b border-slate-800">
              <th className="px-4 py-3 font-medium">User</th>
              <th className="px-4 py-3 font-medium">Amount</th>
              <th className="px-4 py-3 font-medium">Method</th>
              <th className="px-4 py-3 font-medium">TXID</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Date</th>
              <th className="px-4 py-3 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {deposits.map((d) => (
              <tr key={d.id} className="border-b border-slate-800/50">
                <td className="px-4 py-3">
                  <div className="font-medium">{d.user.fullName}</div>
                  <div className="text-xs text-slate-500">{d.user.email}</div>
                </td>
                <td className="px-4 py-3 font-mono">${d.amount.toLocaleString()}</td>
                <td className="px-4 py-3">
                  {d.method.name}
                  {d.method.network && (
                    <div className="text-xs text-slate-500">{d.method.network}</div>
                  )}
                </td>
                <td className="px-4 py-3 font-mono text-xs max-w-[120px] truncate">
                  {d.txid || "—"}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`text-xs px-2 py-1 rounded ${
                      d.status === "completed"
                        ? "bg-emerald-500/20 text-emerald-400"
                        : d.status === "pending"
                        ? "bg-amber-500/20 text-amber-400"
                        : d.status === "rejected" || d.status === "failed"
                        ? "bg-red-500/20 text-red-400"
                        : "bg-slate-700 text-slate-300"
                    }`}
                  >
                    {d.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-xs text-slate-500">
                  {new Date(d.createdAt).toLocaleString()}
                </td>
                <td className="px-4 py-3 space-x-2">
                  {d.status !== "completed" && (
                    <button
                      onClick={() => updateStatus(d.id, "completed")}
                      className="text-xs text-emerald-400 hover:underline"
                    >
                      Approve
                    </button>
                  )}
                  {d.status !== "rejected" && d.status !== "completed" && (
                    <button
                      onClick={() => updateStatus(d.id, "rejected")}
                      className="text-xs text-red-400 hover:underline"
                    >
                      Reject
                    </button>
                  )}
                </td>
              </tr>
            ))}
            {deposits.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                  No deposits
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </AdminShell>
  );
}
