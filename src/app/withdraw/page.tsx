"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { AppShell } from "@/components/AppShell";

type Method = {
  id: string;
  name: string;
  network: string | null;
  symbol: string;
  minAmount: number;
  fee: number;
  feeType: string;
  processingTime: string;
  kind: "crypto" | "payment" | "bank";
  destinationLabel: string;
  destinationPlaceholder: string;
  memoLabel: string | null;
  memoRequired: boolean;
};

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
  method: { name: string; symbol: string; network: string | null };
};

export default function WithdrawPage() {
  const [methods, setMethods] = useState<Method[]>([]);
  const [withdrawals, setWithdrawals] = useState<Withdrawal[]>([]);
  const [balance, setBalance] = useState(0);
  const [methodId, setMethodId] = useState("");
  const [amount, setAmount] = useState("");
  const [destination, setDestination] = useState("");
  const [memo, setMemo] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async () => {
    const [methodRes, historyRes] = await Promise.all([
      fetch("/api/withdrawal-methods"),
      fetch("/api/withdrawals"),
    ]);
    const methodData = await methodRes.json();
    const historyData = await historyRes.json();
    if (!historyRes.ok) throw new Error(historyData.error || "Could not load withdrawals");
    setMethods(methodData.methods || []);
    setWithdrawals(historyData.withdrawals || []);
    setBalance(historyData.balance || 0);
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      load().catch(() => setError("Could not load withdrawal details"));
    }, 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  const selected = methods.find((method) => method.id === methodId);
  const netAmount = useMemo(() => {
    const value = Number(amount) || 0;
    if (!selected) return value;
    const fee = selected.feeType === "percent" ? (value * selected.fee) / 100 : selected.fee;
    return Math.max(0, value - fee);
  }, [amount, selected]);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    setMessage("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/withdrawals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ methodId, amount: Number(amount), destination, memo }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not submit withdrawal");
        return;
      }
      setAmount("");
      setDestination("");
      setMemo("");
      setMessage("Withdrawal request submitted for review.");
      await load();
    } catch {
      setError("Could not submit withdrawal");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppShell>
      <main className="max-w-4xl mx-auto px-4 py-8 space-y-6">
        <div>
          <p className="text-sm text-muted">Available balance</p>
          <h1 className="text-3xl font-mono font-semibold">
            ${balance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </h1>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <form onSubmit={submit} className="bg-card border border-card-border rounded-2xl p-5 space-y-4">
            <h2 className="font-semibold text-lg">Request withdrawal</h2>
            {error && <p className="text-sm text-red-500 bg-red-500/10 rounded-lg p-3">{error}</p>}
            {message && <p className="text-sm text-success bg-success/10 rounded-lg p-3">{message}</p>}

            <div>
              <label className="block text-sm text-muted mb-1.5">Method</label>
              <select
                required
                value={methodId}
                onChange={(event) => {
                  setMethodId(event.target.value);
                  setDestination("");
                  setMemo("");
                }}
                className="w-full bg-background border border-card-border rounded-xl px-4 py-3 text-sm"
              >
                <option value="">Select withdrawal method</option>
                <optgroup label="Payment apps & international transfer">
                  {methods.filter((method) => method.kind !== "crypto").map((method) => (
                    <option key={method.id} value={method.id}>{method.name}{method.network ? ` — ${method.network}` : ""}</option>
                  ))}
                </optgroup>
                <optgroup label="Cryptocurrency">
                  {methods.filter((method) => method.kind === "crypto").map((method) => (
                    <option key={method.id} value={method.id}>{method.name} — {method.network}</option>
                  ))}
                </optgroup>
              </select>
            </div>

            <div>
              <label className="block text-sm text-muted mb-1.5">Amount (USD)</label>
              <input
                required
                type="number"
                step="0.01"
                min={selected?.minAmount || 0.01}
                max={balance}
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
                className="w-full bg-background border border-card-border rounded-xl px-4 py-3 text-sm"
              />
              {selected && (
                <p className="text-xs text-muted mt-1.5">
                  Minimum ${selected.minAmount}. Fee {selected.feeType === "percent" ? `${selected.fee}%` : `$${selected.fee}`}.
                  You receive ${netAmount.toFixed(2)}.
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm text-muted mb-1.5">{selected?.destinationLabel || "Destination details"}</label>
              <textarea
                required
                value={destination}
                onChange={(event) => setDestination(event.target.value)}
                rows={3}
                placeholder={selected?.destinationPlaceholder || "Select a withdrawal method first"}
                className="w-full bg-background border border-card-border rounded-xl px-4 py-3 text-sm resize-none"
              />
            </div>

            {selected?.kind === "crypto" && (
              <div>
                <label className="block text-sm text-muted mb-1.5">{selected.memoLabel}</label>
                <input
                  required={selected.memoRequired}
                  value={memo}
                  onChange={(event) => setMemo(event.target.value)}
                  placeholder={selected.memoRequired ? "Required for this network" : "Leave blank if your wallet does not require one"}
                  className="w-full bg-background border border-card-border rounded-xl px-4 py-3 text-sm"
                />
                <p className="text-xs text-amber-500 mt-1.5">Use only the selected network. A wrong network or memo/tag can permanently lose funds.</p>
              </div>
            )}

            <button
              disabled={submitting || balance <= 0}
              className="w-full bg-accent hover:bg-accent-hover disabled:opacity-50 text-white py-3 rounded-xl font-medium"
            >
              {submitting ? "Submitting…" : "Submit withdrawal"}
            </button>
            {selected && <p className="text-xs text-muted">Typical processing time: {selected.processingTime}</p>}
          </form>

          <div className="bg-card border border-card-border rounded-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-card-border">
              <h2 className="font-semibold">Withdrawal history</h2>
            </div>
            <div className="divide-y divide-card-border max-h-[520px] overflow-y-auto">
              {withdrawals.map((withdrawal) => (
                <div key={withdrawal.id} className="p-4 text-sm">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="font-medium">{withdrawal.method.name}</p>
                      <p className="text-xs text-muted">{new Date(withdrawal.createdAt).toLocaleString()}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-mono">${withdrawal.amount.toLocaleString()}</p>
                      <p className="text-xs capitalize text-muted">{withdrawal.status}</p>
                    </div>
                  </div>
                  {withdrawal.adminNote && <p className="mt-2 text-xs text-muted">Note: {withdrawal.adminNote}</p>}
                  {withdrawal.txid && <p className="mt-1 text-xs font-mono break-all">TXID: {withdrawal.txid}</p>}
                </div>
              ))}
              {withdrawals.length === 0 && (
                <p className="text-center text-sm text-muted py-10">No withdrawal requests yet</p>
              )}
            </div>
          </div>
        </div>
      </main>
    </AppShell>
  );
}

