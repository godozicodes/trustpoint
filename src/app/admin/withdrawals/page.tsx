"use client";

import { AdminShell } from "@/components/admin/AdminShell";

export default function AdminWithdrawalsPage() {
  return (
    <AdminShell>
      <h1 className="text-xl font-semibold mb-2">Withdrawals</h1>
      <p className="text-sm text-slate-500 mb-6">
        Approve or reject user withdrawal requests. Settings (min amounts, fees, methods) are managed from the database / upcoming settings API.
      </p>
      <div className="bg-[#111827] border border-slate-800 rounded-xl p-8 text-center text-slate-500 text-sm">
        Withdrawal list API is wired in schema. Connect list + approve/reject UI the same way as Deposits (PATCH status: pending → processing → completed / rejected).
        <br />
        <br />
        Full list endpoint and status actions will appear here once users start requesting withdrawals.
      </div>
    </AdminShell>
  );
}
