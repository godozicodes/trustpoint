"use client";

import { useCallback, useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";

type Method = {
  id: string;
  name: string;
  slug: string;
  network: string | null;
  symbol: string;
  minDeposit: number;
  confirmationTime: string;
  isRecommended: boolean;
  description: string | null;
  walletAddress: string | null;
};

type HistoryItem = {
  id: string;
  amount: number;
  txid: string | null;
  createdAt: string;
  status: string;
  method: { name: string; symbol: string; network: string | null };
};

const ICONS: Record<string, { bg: string; color: string; label: string }> = {
  btc: { bg: "bg-orange-100 dark:bg-orange-500/20", color: "text-orange-500", label: "₿" },
  "usdt-trc20": { bg: "bg-emerald-100 dark:bg-emerald-500/20", color: "text-emerald-600", label: "USDT" },
  "usdt-erc20": { bg: "bg-blue-100 dark:bg-blue-500/20", color: "text-blue-600", label: "USDT" },
  eth: { bg: "bg-indigo-100 dark:bg-indigo-500/20", color: "text-indigo-500", label: "ETH" },
  sol: { bg: "bg-violet-100 dark:bg-violet-500/20", color: "text-violet-500", label: "SOL" },
  "usdc-sol": { bg: "bg-sky-100 dark:bg-sky-500/20", color: "text-sky-600", label: "USDC" },
  paypal: { bg: "bg-slate-100 dark:bg-slate-500/20", color: "text-slate-500", label: "PP" },
};

export default function DepositPage() {
  const [methods, setMethods] = useState<Method[]>([]);
  const [selected, setSelected] = useState<Method | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [copied, setCopied] = useState(false);
  const [amount, setAmount] = useState("");
  const [proofMethod, setProofMethod] = useState("");
  const [txid, setTxid] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [toast, setToast] = useState("");

  const loadHistory = useCallback(async () => {
    const res = await fetch("/api/deposits");
    const data = await res.json();
    if (res.status === 401) {
      window.location.href = "/login";
      return;
    }
    if (!res.ok) throw new Error(data.error || "Could not load deposits");
    setHistory(data.deposits || []);
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      Promise.all([
        fetch("/api/deposit-methods").then((res) => res.json()),
        loadHistory(),
      ])
        .then(([methodData]) => setMethods(methodData.methods || []))
        .catch(() => setToast("Could not load deposit details"));
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadHistory]);

  const qrDataUrl = selected?.walletAddress
    ? `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(selected.walletAddress)}`
    : null;

  const openDeposit = (m: Method) => {
    setSelected(m);
    setShowModal(true);
    setCopied(false);
  };

  const copyAddress = async () => {
    if (!selected?.walletAddress) return;
    await navigator.clipboard.writeText(selected.walletAddress);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const submitProof = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || !proofMethod) {
      setToast("Enter amount and select method");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/deposits", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ methodId: proofMethod, amount: Number(amount), txid }),
      });
      const data = await res.json();
      if (!res.ok) {
        setToast(data.error || "Could not submit deposit");
        return;
      }
      setToast("Deposit submitted — pending admin review");
      setAmount("");
      setProofMethod("");
      setTxid("");
      await loadHistory();
    } catch {
      setToast("Could not submit deposit");
    } finally {
      setSubmitting(false);
      setTimeout(() => setToast(""), 3500);
    }
  };

  const isPaypal = selected?.slug === "paypal";

  const openCustomerCare = () => {
    setShowModal(false);
    window.dispatchEvent(new Event("trustpoint:open-support"));
  };

  return (
    <AppShell>
      <main className="max-w-lg mx-auto px-4 py-8 pb-24">
        {toast && (
          <div className="mb-4 bg-accent/10 border border-accent/30 text-accent text-sm rounded-xl px-4 py-3">
            {toast}
          </div>
        )}

        {/* ── Select Payment Method ── */}
        <h1 className="text-xs font-semibold tracking-wider text-muted uppercase mb-4">
          Select Payment Method
        </h1>

        <div className="space-y-3 mb-10">
          {methods.map((m) => {
            const icon = ICONS[m.slug] || { bg: "bg-slate-100", color: "text-slate-500", label: m.symbol };
            return (
              <div
                key={m.id}
                className="bg-card border border-card-border rounded-2xl p-5 text-center"
              >
                <div className={`w-14 h-14 rounded-2xl ${icon.bg} ${icon.color} flex items-center justify-center mx-auto mb-3 text-lg font-bold`}>
                  {icon.label}
                </div>
                <h3 className="font-semibold text-base mb-1">{m.name}</h3>
                <p className="text-xs text-muted mb-4 px-2 leading-relaxed">
                  {m.description ||
                    (m.network
                      ? `${m.network}. Scan QR or copy address.`
                      : "Scan QR or copy address.")}
                  {m.isRecommended && " Recommended."}
                </p>
                <button
                  onClick={() => openDeposit(m)}
                  className="w-full bg-accent hover:bg-accent-hover text-white font-medium py-2.5 rounded-xl text-sm transition flex items-center justify-center gap-2"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="3" y="3" width="18" height="18" rx="2" />
                    <path d="M7 7h.01M17 7h.01M7 17h.01M17 17h.01" />
                  </svg>
                  {m.slug === "paypal" ? "Get Details" : "Deposit Now"}
                </button>
              </div>
            );
          })}
          {methods.length === 0 && (
            <p className="text-center text-muted text-sm py-8">Loading methods…</p>
          )}
        </div>

        {/* ── Submit Deposit Proof ── */}
        <div className="bg-card border border-card-border rounded-2xl p-5 mb-8">
          <div className="flex items-center gap-2 mb-5">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-accent">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="17 8 12 3 7 8" />
              <line x1="12" y1="3" x2="12" y2="15" />
            </svg>
            <h2 className="font-semibold">Submit Deposit Proof</h2>
          </div>

          <form onSubmit={submitProof} className="space-y-4">
            <div>
              <label className="block text-sm text-muted mb-1.5">Amount (USD)</label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                className="w-full bg-background border border-card-border rounded-xl px-4 py-3 text-sm outline-none focus:border-accent"
              />
            </div>
            <div>
              <label className="block text-sm text-muted mb-1.5">Payment Method</label>
              <select
                value={proofMethod}
                onChange={(e) => setProofMethod(e.target.value)}
                className="w-full bg-background border border-card-border rounded-xl px-4 py-3 text-sm outline-none focus:border-accent"
              >
                <option value="">Select Method</option>
                {methods.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm text-muted mb-1.5">Transaction ID / reference</label>
              <input
                type="text"
                value={txid}
                onChange={(e) => setTxid(e.target.value)}
                placeholder="Optional blockchain TXID or payment reference"
                className="w-full bg-background border border-card-border rounded-xl px-4 py-3 text-sm outline-none focus:border-accent"
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-accent hover:bg-accent-hover disabled:opacity-60 text-white font-medium py-3 rounded-xl text-sm transition flex items-center justify-center gap-2"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="22" y1="2" x2="11" y2="13" />
                <polygon points="22 2 15 22 11 13 2 9 22 2" />
              </svg>
              {submitting ? "Submitting…" : "Submit Proof"}
            </button>
          </form>
        </div>

        {/* ── Deposit History ── */}
        <div className="bg-card border border-card-border rounded-2xl overflow-hidden">
          <div className="flex items-center gap-2 px-5 py-4 border-b border-card-border">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-muted">
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
            <h2 className="font-semibold">Deposit History</h2>
          </div>
          {history.length === 0 ? (
            <p className="text-center text-muted text-sm py-10">No deposit history yet</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs text-muted border-b border-card-border">
                    <th className="px-4 py-3 font-medium">#</th>
                    <th className="px-4 py-3 font-medium">Method</th>
                    <th className="px-4 py-3 font-medium">Amount</th>
                    <th className="px-4 py-3 font-medium">Date</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {history.map((h, i) => (
                    <tr key={h.id} className="border-b border-card-border/50">
                      <td className="px-4 py-3 text-muted">{i + 1}</td>
                      <td className="px-4 py-3">{h.method.name}</td>
                      <td className="px-4 py-3 font-mono">${h.amount.toLocaleString()}</td>
                      <td className="px-4 py-3 text-xs text-muted">{new Date(h.createdAt).toLocaleString()}</td>
                      <td className="px-4 py-3">
                        <span className="text-xs px-2 py-0.5 rounded bg-amber-500/15 text-amber-600 dark:text-amber-400">
                          {h.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      {/* ── Deposit Modal ── */}
      {showModal && selected && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 p-0 sm:p-4">
          <div className="bg-card w-full sm:max-w-md sm:rounded-2xl rounded-t-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between px-5 py-4 border-b border-card-border sticky top-0 bg-card">
              <h2 className="font-semibold flex items-center gap-2">
                <span className={(ICONS[selected.slug]?.color || "") + " text-lg"}>
                  {ICONS[selected.slug]?.label || selected.symbol}
                </span>
                {selected.name} Deposit
              </h2>
              <button
                onClick={() => setShowModal(false)}
                className="text-muted hover:text-foreground text-xl leading-none p-1"
              >
                ×
              </button>
            </div>

            <div className="p-5 space-y-4">
              {isPaypal ? (
                <div className="bg-accent/10 border border-accent/20 rounded-xl p-4 text-sm text-foreground leading-relaxed">
                  PayPal deposits are handled by customer care. Contact a worker to receive the
                  current payment instructions before sending money. Minimum deposit:{" "}
                  <strong>${selected.minDeposit} USD</strong>.
                </div>
              ) : !selected.walletAddress ? (
                <div className="bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-400 rounded-xl p-4 text-sm">
                  Address not configured by administrator. Please try another method or contact
                  support.
                </div>
              ) : (
                <>
                  {selected.network && (
                    <div className="text-center">
                      <span className="inline-block text-xs font-semibold tracking-wide uppercase px-3 py-1 rounded-full bg-orange-500/15 text-orange-600 dark:text-orange-400">
                        {selected.network}
                      </span>
                    </div>
                  )}

                  <p className="text-sm text-center text-muted leading-relaxed">
                    Scan the QR code below or copy the address. Send{" "}
                    <strong className="text-foreground">{selected.symbol}</strong> only to this
                    address.
                    <br />
                    Minimum: <strong className="text-foreground">${selected.minDeposit} USD</strong>.
                    Credited after {selected.confirmationTime}.
                  </p>

                  {qrDataUrl && (
                    <div className="flex justify-center py-2">
                      <div className="bg-white p-3 rounded-xl shadow-sm">
                        <img src={qrDataUrl} alt="Deposit QR" width={180} height={180} />
                      </div>
                    </div>
                  )}

                  <div className="bg-background border border-card-border rounded-xl px-4 py-3 text-center">
                    <code className="text-xs font-mono break-all leading-relaxed">
                      {selected.walletAddress}
                    </code>
                  </div>

                  <button
                    onClick={copyAddress}
                    className="w-full bg-accent hover:bg-accent-hover text-white font-medium py-3 rounded-xl text-sm transition flex items-center justify-center gap-2"
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <rect x="9" y="9" width="13" height="13" rx="2" />
                      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                    </svg>
                    {copied ? "Copied!" : "Copy Address"}
                  </button>

                  <div className="flex gap-2 text-xs text-amber-700 dark:text-amber-400 bg-amber-500/10 rounded-xl px-3 py-2.5">
                    <span>⚠</span>
                    <span>
                      Only send {selected.symbol} to this address. Sending other coins will result in
                      permanent loss.
                    </span>
                  </div>
                </>
              )}

              {isPaypal && (
                <div className="grid grid-cols-2 gap-2">
                  <button onClick={() => setShowModal(false)} className="w-full border border-card-border py-2.5 rounded-xl text-sm text-muted hover:text-foreground">Close</button>
                  <button onClick={openCustomerCare} className="w-full bg-accent hover:bg-accent-hover text-white py-2.5 rounded-xl text-sm font-medium">Customer care</button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
