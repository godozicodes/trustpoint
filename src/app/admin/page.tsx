"use client";

import { useEffect, useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";

type Stats = {
  totalUsers: number;
  activeUsers: number;
  totalDeposits: number;
  completedDeposits: number;
  totalWithdrawals: number;
  pendingWithdrawals: number;
  totalDepositVolume: number;
  totalWithdrawalVolume: number;
  recentUsers: { id: string; fullName: string; email: string; createdAt: string }[];
  recentDeposits: {
    id: string;
    amount: number;
    status: string;
    createdAt: string;
    user: { email: string; fullName: string };
    method: { name: string };
  }[];
};

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    fetch("/api/admin/stats")
      .then((r) => r.json())
      .then(setStats)
      .catch(console.error);
  }, []);

  return (
    <AdminShell>
      <h1 className="text-xl font-semibold mb-6">Dashboard</h1>

      {!stats ? (
        <p className="text-slate-500">Loading stats…</p>
      ) : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {[
              { label: "Total Users", value: stats.totalUsers },
              { label: "Active Users", value: stats.activeUsers },
              { label: "Deposit Volume", value: `$${stats.totalDepositVolume.toLocaleString()}` },
              { label: "Pending Withdrawals", value: stats.pendingWithdrawals },
            ].map((c) => (
              <div key={c.label} className="bg-[#111827] border border-slate-800 rounded-xl p-4">
                <div className="text-xs text-slate-500 mb-1">{c.label}</div>
                <div className="text-2xl font-semibold font-mono">{c.value}</div>
              </div>
            ))}
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            <div className="bg-[#111827] border border-slate-800 rounded-xl overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-800 text-sm font-medium">Recent Users</div>
              <div className="divide-y divide-slate-800/60">
                {stats.recentUsers.length === 0 && (
                  <div className="px-4 py-6 text-sm text-slate-500">No users yet</div>
                )}
                {stats.recentUsers.map((u) => (
                  <div key={u.id} className="px-4 py-3 flex justify-between text-sm">
                    <div>
                      <div className="font-medium">{u.fullName}</div>
                      <div className="text-slate-500 text-xs">{u.email}</div>
                    </div>
                    <div className="text-xs text-slate-500">
                      {new Date(u.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-[#111827] border border-slate-800 rounded-xl overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-800 text-sm font-medium">Recent Deposits</div>
              <div className="divide-y divide-slate-800/60">
                {stats.recentDeposits.length === 0 && (
                  <div className="px-4 py-6 text-sm text-slate-500">No deposits yet</div>
                )}
                {stats.recentDeposits.map((d) => (
                  <div key={d.id} className="px-4 py-3 flex justify-between text-sm">
                    <div>
                      <div className="font-medium">${d.amount.toLocaleString()}</div>
                      <div className="text-slate-500 text-xs">
                        {d.user.fullName} · {d.method.name}
                      </div>
                    </div>
                    <div className="text-xs">
                      <span
                        className={
                          d.status === "completed"
                            ? "text-emerald-400"
                            : d.status === "pending"
                            ? "text-amber-400"
                            : "text-slate-400"
                        }
                      >
                        {d.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </AdminShell>
  );
}
