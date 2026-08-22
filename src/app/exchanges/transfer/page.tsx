"use client";

import Link from "next/link";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { AppShell } from "@/components/AppShell";

type Provider = "bybit" | "binance";
type Connection = {
  provider: Provider;
  connected: boolean;
  transfersEnabled: boolean;
  apiKeyHint?: string;
};
type Method = {
  id: string;
  name: string;
  slug: string;
  network: string | null;
  symbol: string;
  walletAddress: string;
  minDeposit: number;
  confirmationTime: string;
  isRecommended: boolean;
};
type TransferResult = {
  depositId: string;
  provider: Provider;
  providerWithdrawalId: string;
  assetAmount: number;
  symbol: string;
  network: string | null;
  destination: string;
  estimatedUsd: number;
  status: string;
};

const providerName: Record<Provider, string> = { bybit: "Bybit", binance: "Binance" };
const money = (value = 0) => `$${value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export default function TransferToTrustPointPage() {
  const [connections, setConnections] = useState<Connection[]>([]);
  const [methods, setMethods] = useState<Method[]>([]);
  const [provider, setProvider] = useState<Provider>("bybit");
  const [methodId, setMethodId] = useState("");
  const [amount, setAmount] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<TransferResult | null>(null);

  useEffect(() => {
    fetch("/api/exchanges/transfer-to-trustpoint", { cache: "no-store" })
      .then(async (response) => {
        const body = await response.json();
        if (!response.ok) throw new Error(body.error || "Could not load transfer options");
        return body;
      })
      .then((body) => {
        setConnections(body.connections || []);
        setMethods(body.methods || []);
        const first = (body.methods || [])[0];
        if (first) setMethodId(first.id);
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Could not load transfer options"))
      .finally(() => setLoading(false));
  }, []);

  const selectedMethod = useMemo(() => methods.find((method) => method.id === methodId) || null, [methodId, methods]);
  const connection = connections.find((item) => item.provider === provider);
  const ready = Boolean(connection?.connected && connection?.transfersEnabled);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!selectedMethod || !confirmed || !ready) return;
    setSubmitting(true);
    setError("");
    setResult(null);
    try {
      const response = await fetch("/api/exchanges/transfer-to-trustpoint", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          provider,
          methodId: selectedMethod.id,
          amount: Number(amount),
          confirmation: "TRANSFER_TO_TRUSTPOINT",
        }),
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || "Transfer failed");
      setResult(body.transfer);
      setAmount("");
      setConfirmed(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Transfer failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppShell>
      <main className="min-h-[calc(100vh-3.5rem)] bg-[#050914] px-4 py-7 text-slate-100 sm:px-6 lg:px-8 lg:py-10">
        <div className="mx-auto max-w-5xl">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[.18em] text-emerald-300">Exchange funding</p>
              <h1 className="mt-2 text-3xl font-semibold tracking-[-.035em] text-white sm:text-4xl">Transfer to TrustPoint</h1>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400">Send crypto from your connected Bybit or Binance account directly to one of TrustPoint&apos;s admin-configured deposit wallets without leaving TrustPoint.</p>
            </div>
            <Link href="/exchanges" className="rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-semibold text-slate-200">Manage connections</Link>
          </div>

          {error && <div className="mt-6 rounded-2xl border border-red-400/15 bg-red-400/8 px-4 py-3 text-sm text-red-200">{error}</div>}

          {result && (
            <div className="mt-6 rounded-[1.5rem] border border-emerald-400/20 bg-emerald-400/8 p-5">
              <p className="text-xs font-semibold uppercase tracking-[.16em] text-emerald-300">Transfer submitted</p>
              <h2 className="mt-2 text-xl font-semibold text-white">{result.assetAmount} {result.symbol} sent from {providerName[result.provider]}</h2>
              <p className="mt-2 text-sm leading-6 text-slate-400">TrustPoint created deposit <span className="font-mono text-slate-300">{result.depositId}</span> with status <strong className="text-amber-300">{result.status}</strong>. Admin should verify what arrives on-chain before completing and crediting the deposit.</p>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-white/8 bg-black/20 p-3"><p className="text-[10px] uppercase tracking-[.12em] text-slate-600">Estimated value</p><p className="mt-1 font-mono text-lg text-white">{money(result.estimatedUsd)}</p></div>
                <div className="rounded-xl border border-white/8 bg-black/20 p-3"><p className="text-[10px] uppercase tracking-[.12em] text-slate-600">Provider withdrawal ID</p><p className="mt-1 break-all font-mono text-xs text-slate-300">{result.providerWithdrawalId}</p></div>
              </div>
              <Link href="/deposit" className="mt-4 inline-flex text-sm font-semibold text-emerald-300 hover:text-emerald-200">View deposit history →</Link>
            </div>
          )}

          {loading ? (
            <div className="py-24 text-center text-sm text-slate-500">Loading connected accounts and TrustPoint wallets…</div>
          ) : (
            <div className="mt-8 grid gap-6 lg:grid-cols-[.8fr_1.2fr]">
              <div className="space-y-4">
                <div className="rounded-[1.6rem] border border-white/8 bg-[#0a1220] p-5">
                  <p className="text-xs uppercase tracking-[.16em] text-slate-500">1 · Source exchange</p>
                  <div className="mt-4 grid gap-3">
                    {(["bybit", "binance"] as Provider[]).map((item) => {
                      const c = connections.find((connection) => connection.provider === item);
                      const active = provider === item;
                      return (
                        <button key={item} type="button" onClick={() => setProvider(item)} className={`rounded-2xl border p-4 text-left transition ${active ? "border-blue-400/35 bg-blue-400/10" : "border-white/8 bg-black/15 hover:border-white/15"}`}>
                          <div className="flex items-center justify-between gap-3"><div><p className="font-semibold text-white">{providerName[item]}</p><p className="mt-1 text-xs text-slate-500">{c?.connected ? c.apiKeyHint || "Connected" : "Not connected"}</p></div><span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase ${c?.transfersEnabled ? "bg-emerald-400/10 text-emerald-300" : "bg-slate-700/50 text-slate-500"}`}>{c?.transfersEnabled ? "Transfer ready" : c?.connected ? "Permission off" : "Offline"}</span></div>
                        </button>
                      );
                    })}
                  </div>
                  {!ready && (
                    <div className="mt-4 rounded-xl border border-amber-300/15 bg-amber-300/6 p-3 text-xs leading-5 text-amber-100">{connection?.connected ? `Replace the ${providerName[provider]} key and enable “Transfer to TrustPoint”. The exchange key must have withdrawal permission.` : `Connect ${providerName[provider]} first.`} <Link href="/exchanges" className="font-semibold underline">Open Exchange Accounts</Link></div>
                  )}
                </div>

                <div className="rounded-[1.6rem] border border-white/8 bg-[#0a1220] p-5">
                  <p className="text-xs uppercase tracking-[.16em] text-slate-500">Security boundary</p>
                  <p className="mt-3 text-sm leading-6 text-slate-400">This page cannot accept a custom destination address. The server uses only wallet addresses currently enabled by TrustPoint admin. Admin cannot trigger this user transfer endpoint from the admin dashboard.</p>
                </div>
              </div>

              <form onSubmit={submit} className="rounded-[1.8rem] border border-white/10 bg-[#0a1220] p-5 shadow-[0_28px_80px_rgba(0,0,0,.25)] sm:p-6">
                <p className="text-xs uppercase tracking-[.16em] text-slate-500">2 · TrustPoint destination</p>
                <div className="mt-5 space-y-5">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-400">Deposit wallet</label>
                    <select value={methodId} onChange={(event) => setMethodId(event.target.value)} className="w-full rounded-xl border border-white/10 bg-black/25 px-4 py-3 text-sm outline-none focus:border-blue-400/60">
                      {methods.map((method) => <option key={method.id} value={method.id}>{method.name} · {method.network}</option>)}
                    </select>
                    {methods.length === 0 && <p className="mt-2 text-xs text-amber-300">Admin has not configured any enabled crypto deposit wallet yet.</p>}
                  </div>

                  {selectedMethod && (
                    <div className="rounded-2xl border border-white/8 bg-black/20 p-4">
                      <div className="flex items-center justify-between gap-3"><div><p className="text-xs text-slate-500">Network</p><p className="mt-1 font-semibold text-slate-200">{selectedMethod.network || "—"}</p></div>{selectedMethod.isRecommended && <span className="rounded-full bg-emerald-400/10 px-2.5 py-1 text-[10px] font-semibold uppercase text-emerald-300">Recommended</span>}</div>
                      <p className="mt-4 text-xs text-slate-500">TrustPoint destination</p>
                      <p className="mt-1 break-all font-mono text-xs leading-5 text-slate-300">{selectedMethod.walletAddress}</p>
                      <p className="mt-3 text-[11px] text-slate-600">Minimum deposit: {money(selectedMethod.minDeposit)} · Typical crediting: {selectedMethod.confirmationTime}</p>
                    </div>
                  )}

                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-400">Amount {selectedMethod ? `(${selectedMethod.symbol})` : ""}</label>
                    <input type="number" min="0" step="any" value={amount} onChange={(event) => setAmount(event.target.value)} placeholder={selectedMethod?.symbol === "BTC" ? "0.001" : "100"} className="w-full rounded-xl border border-white/10 bg-black/25 px-4 py-3 font-mono text-sm outline-none focus:border-blue-400/60" />
                    <p className="mt-2 text-[11px] leading-5 text-slate-600">The exchange may charge a network withdrawal fee. TrustPoint records the requested amount/value, but admin must verify the actual amount received before crediting.</p>
                  </div>

                  <label className="flex cursor-pointer gap-3 rounded-2xl border border-amber-300/15 bg-amber-300/5 p-4">
                    <input type="checkbox" checked={confirmed} onChange={(event) => setConfirmed(event.target.checked)} className="mt-1 h-4 w-4" />
                    <span className="text-xs leading-5 text-slate-400"><strong className="text-amber-200">I confirm this transfer.</strong> Send the selected asset from my connected {providerName[provider]} account to the exact TrustPoint wallet shown above. I understand blockchain withdrawals may be irreversible.</span>
                  </label>

                  <button disabled={!ready || !selectedMethod || !amount || !confirmed || submitting} className="w-full rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 px-4 py-3.5 text-sm font-bold text-slate-950 shadow-[0_16px_40px_rgba(16,185,129,.20)] disabled:cursor-not-allowed disabled:opacity-40">{submitting ? "Submitting transfer…" : `Transfer from ${providerName[provider]}`}</button>
                </div>
              </form>
            </div>
          )}
        </div>
      </main>
    </AppShell>
  );
}
