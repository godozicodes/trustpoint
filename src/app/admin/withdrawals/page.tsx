"use client";

import { useCallback, useEffect, useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";

type Withdrawal = {
  id: string;
  amount: number;
  fee: number;
  netAmount: number;
  destination: string;
  status: string;
  txid: string | null;
  adminNote: string | null;
  createdAt: string;
  user: { fullName: string; email: string; username: string | null };
  method: { name: string; symbol: string; network: string | null };
};

export default function AdminWithdrawalsPage() {
  const [withdrawals, setWithdrawals] = useState<Withdrawal[]>([]);
  const [status, setStatus] = useState("all");
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    const res = await fetch(`/api/admin/withdrawals?status=${status}`);
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Could not load withdrawals");
    setWithdrawals(data.withdrawals || []);
  }, [status]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      load().catch((err) => setError(err.message));
    }, 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  const updateStatus = async (withdrawal: Withdrawal, nextStatus: string) => {
    let adminNote: string | undefined;
    let txid: string | undefined;
    if (nextStatus === "rejected") {
      adminNote = window.prompt("Reason for rejection (shown to the user):") || undefined;
      if (!adminNote) return;
    }
    if (nextStatus === "completed") {
      txid = window.prompt("Transaction ID/reference (optional):") || undefined;
    }

    const res = await fetch("/api/admin/withdrawals", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: withdrawal.id, status: nextStatus, adminNote, txid }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Could not update withdrawal");
      return;
    }
    setError("");
    await load();
  };

  const statusStyle = (value: string) => {
    if (value === "completed") return "bg-emerald-500/20 text-emerald-400";
    if (value === "rejected") return "bg-red-500/20 text-red-400";
    if (value === "approved") return "bg-blue-500/20 text-blue-400";
    if (value === "pending") return "bg-amber-500/20 text-amber-400";
    return "bg-slate-700 text-slate-300";
  };

  return (
    <AdminShell>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-semibold">Withdrawals</h1>
          <p className="text-sm text-slate-500 mt-1">Review, approve, reject, and complete requests.</p>
        </div>
        <select
          value={status}
          onChange={(event) => setStatus(event.target.value)}
          className="bg-[#111827] border border-slate-700 rounded-lg px-3 py-2 text-sm"
        >
          <option value="all">All</option>
          <option value="pending">Pending</option>
          <option value="processing">Processing</option>
          <option value="approved">Approved</option>
          <option value="completed">Completed</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      {error && <p className="mb-4 text-sm text-red-400 bg-red-500/10 rounded-lg p-3">{error}</p>}

      <div className="bg-[#111827] border border-slate-800 rounded-xl overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-slate-500 border-b border-slate-800">
              <th className="px-4 py-3 font-medium">User</th>
              <th className="px-4 py-3 font-medium">Amount</th>
              <th className="px-4 py-3 font-medium">Method / destination</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Date</th>
              <th className="px-4 py-3 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {withdrawals.map((withdrawal) => (
              <tr key={withdrawal.id} className="border-b border-slate-800/50 align-top">
                <td className="px-4 py-3">
                  <div className="font-medium">{withdrawal.user.fullName}</div>
                  <div className="text-xs text-slate-500">{withdrawal.user.email}</div>
                </td>
                <td className="px-4 py-3 font-mono">
                  <div>${withdrawal.amount.toLocaleString()}</div>
                  <div className="text-xs text-slate-500">Fee ${withdrawal.fee} · Net ${withdrawal.netAmount}</div>
                </td>
                <td className="px-4 py-3 max-w-[240px]">
                  <div>{withdrawal.method.name}</div>
                  <div className="text-xs text-slate-500 font-mono break-all">{withdrawal.destination}</div>
                  {withdrawal.txid && <div className="text-xs text-slate-500 font-mono break-all mt-1">TXID: {withdrawal.txid}</div>}
                </td>
                <td className="px-4 py-3">
                  <span className={`text-xs px-2 py-1 rounded capitalize ${statusStyle(withdrawal.status)}`}>
                    {withdrawal.status}
                  </span>
                  {withdrawal.adminNote && <div className="text-xs text-slate-500 mt-2">{withdrawal.adminNote}</div>}
                </td>
                <td className="px-4 py-3 text-xs text-slate-500">
                  {new Date(withdrawal.createdAt).toLocaleString()}
                </td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-2">
                    {withdrawal.status === "pending" && (
                      <button onClick={() => updateStatus(withdrawal, "processing")} className="text-xs text-slate-300 hover:underline">
                        Process
                      </button>
                    )}
                    {(withdrawal.status === "pending" || withdrawal.status === "processing") && (
                      <button onClick={() => updateStatus(withdrawal, "approved")} className="text-xs text-blue-400 hover:underline">
                        Approve
                      </button>
                    )}
                    {withdrawal.status === "approved" && (
                      <button onClick={() => updateStatus(withdrawal, "completed")} className="text-xs text-emerald-400 hover:underline">
                        Complete
                      </button>
                    )}
                    {!["completed", "rejected"].includes(withdrawal.status) && (
                      <button onClick={() => updateStatus(withdrawal, "rejected")} className="text-xs text-red-400 hover:underline">
                        Reject
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
            {withdrawals.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-slate-500">No withdrawals</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </AdminShell>
  );
}
