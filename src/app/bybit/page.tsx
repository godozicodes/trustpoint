"use client";

import Link from "next/link";
import { FormEvent, useCallback, useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";

type Asset = {
  coin: string;
  walletBalance: number;
  equity: number;
  usdValue: number;
  unrealisedPnl: number;
};

type Position = {
  symbol: string;
  side: string;
  size: number;
  avgPrice: number;
  markPrice: number;
  positionValue: number;
  unrealisedPnl: number;
  realisedPnl: number;
  leverage: number;
  liqPrice: number;
  updatedTime: string | null;
};

type BybitAccount = {
  connected: boolean;
  readOnly?: boolean;
  apiKeyHint?: string;
  lastSyncedAt?: string;
  syncError?: string;
  account?: {
    totalEquity: number;
    totalWalletBalance: number;
    totalAvailableBalance: number;
    totalPerpUPL: number;
    assets: Asset[];
  };
  positions?: Position[];
};

const money = (value = 0) =>
  `$${value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export default function BybitAccountPage() {
  const [data, setData] = useState<BybitAccount | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [disconnecting, setDisconnecting] = useState(false);
  const [apiKey, setApiKey] = useState("");
  const [apiSecret, setApiSecret] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadAccount = useCallback(async (manual = false) => {
    if (manual) setRefreshing(true);
    else setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/bybit/account", { cache: "no-store" });
      const body = await response.json();
      if (!response.ok && !body.connected) throw new Error(body.error || "Could not load trading account");
      setData(body);
      if (body.syncError) setError(body.syncError);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load trading account");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadAccount();
  }, [loadAccount]);

  const connect = async (event: FormEvent) => {
    event.preventDefault();
    setConnecting(true);
    setError("");
    setMessage("");
    try {
      const response = await fetch("/api/bybit/connection", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ apiKey, apiSecret }),
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || "Could not connect Bybit");
      setApiKey("");
      setApiSecret("");
      setMessage("Bybit account connected. TrustPoint can now show the real trading balance and positions.");
      await loadAccount(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not connect Bybit");
    } finally {
      setConnecting(false);
    }
  };

  const disconnect = async () => {
    if (!window.confirm("Disconnect this Bybit account from TrustPoint? No funds will be moved.")) return;
    setDisconnecting(true);
    setError("");
    setMessage("");
    try {
      const response = await fetch("/api/bybit/connection", { method: "DELETE" });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || "Could not disconnect Bybit");
      setData({ connected: false });
      setMessage("Bybit account disconnected.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not disconnect Bybit");
    } finally {
      setDisconnecting(false);
    }
  };

  const connected = Boolean(data?.connected);
  const account = data?.account;
  const positions = data?.positions || [];

  return (
    <AppShell>
      <main className="min-h-[calc(100vh-3.5rem)] bg-[#050914] px-4 py-7 text-slate-100 sm:px-6 lg:px-8 lg:py-10">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-blue-300/15 bg-blue-400/8 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[.18em] text-blue-200">
                <span className={`h-1.5 w-1.5 rounded-full ${connected ? "bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,.85)]" : "bg-slate-500"}`} />
                Connected trading account
              </div>
              <h1 className="mt-5 text-3xl font-semibold tracking-[-.035em] text-white sm:text-4xl">Your real Bybit account, inside TrustPoint.</h1>
              <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-400 sm:text-base">
                Funds stay on Bybit. TrustPoint securely reads your real Unified Trading Account balance and open USDT perpetual positions so your trading equity appears here without creating a fake internal balance.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link href="/copy-trading" className="rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-semibold text-slate-200 transition hover:bg-white/8">Copy Trading</Link>
              {connected && (
                <button onClick={() => loadAccount(true)} disabled={refreshing} className="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:opacity-60">
                  {refreshing ? "Syncing…" : "Sync now"}
                </button>
              )}
            </div>
          </div>

          {error && <div className="mt-6 rounded-2xl border border-red-400/15 bg-red-400/8 px-4 py-3 text-sm text-red-200">{error}</div>}
          {message && <div className="mt-6 rounded-2xl border border-emerald-400/15 bg-emerald-400/8 px-4 py-3 text-sm text-emerald-200">{message}</div>}

          {loading ? (
            <div className="py-28 text-center text-sm text-slate-500">Checking connected trading account…</div>
          ) : !connected ? (
            <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_.8fr]">
              <form onSubmit={connect} className="rounded-[2rem] border border-white/9 bg-[#0a1220] p-5 shadow-[0_30px_90px_rgba(0,0,0,.28)] sm:p-7">
                <p className="text-xs font-semibold uppercase tracking-[.18em] text-blue-300">Connect Bybit</p>
                <h2 className="mt-2 text-2xl font-semibold text-white">Link a read-only API key</h2>
                <p className="mt-2 text-sm leading-6 text-slate-500">TrustPoint will reject any key that is not marked Read-Only by Bybit.</p>

                <div className="mt-6 space-y-4">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-400">API key</label>
                    <input value={apiKey} onChange={(event) => setApiKey(event.target.value)} autoComplete="off" required className="w-full rounded-xl border border-white/10 bg-black/25 px-4 py-3 text-sm text-white outline-none transition focus:border-blue-400/60" placeholder="Paste your Bybit API key" />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-400">API secret</label>
                    <input type="password" value={apiSecret} onChange={(event) => setApiSecret(event.target.value)} autoComplete="new-password" required className="w-full rounded-xl border border-white/10 bg-black/25 px-4 py-3 text-sm text-white outline-none transition focus:border-blue-400/60" placeholder="Paste the API secret once" />
                  </div>
                </div>

                <button disabled={connecting || !apiKey || !apiSecret} className="mt-6 w-full rounded-xl bg-gradient-to-r from-blue-600 to-indigo-500 px-4 py-3.5 text-sm font-semibold text-white shadow-[0_14px_36px_rgba(37,99,235,.25)] transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50">
                  {connecting ? "Verifying securely…" : "Connect trading account"}
                </button>
                <p className="mt-3 text-center text-[11px] leading-5 text-slate-600">Credentials are encrypted before storage and are never returned to the browser.</p>
              </form>

              <div className="rounded-[2rem] border border-amber-300/10 bg-[radial-gradient(circle_at_90%_10%,rgba(245,158,11,.10),transparent_17rem),#09111d] p-5 sm:p-7">
                <p className="text-xs font-semibold uppercase tracking-[.18em] text-amber-300">Create the right key</p>
                <h2 className="mt-2 text-2xl font-semibold text-white">Read access only.</h2>
                <div className="mt-5 space-y-4 text-sm leading-6 text-slate-400">
                  <p>Open Bybit on the web, create a new API key, and set it to <strong className="font-semibold text-white">Read-Only</strong>. Do not enable withdrawal or order-placement access.</p>
                  <p>Use the normal Bybit account that will follow traders — not the TrustPointFX Master Trader subaccount.</p>
                  <p>After a copy trade starts on Bybit, return here and TrustPoint will sync the account equity and supported open positions.</p>
                </div>
                <a href="https://www.bybit.com/app/user/api-management" target="_blank" rel="noreferrer" className="mt-6 inline-flex rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-semibold text-slate-200 transition hover:bg-white/8">Open Bybit API Management ↗</a>
              </div>
            </div>
          ) : (
            <>
              <section className="mt-8 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                {[
                  { label: "Trading equity", value: money(account?.totalEquity), note: "Real Bybit account equity" },
                  { label: "Available to trade", value: money(account?.totalAvailableBalance), note: "Unified account available balance" },
                  { label: "Wallet balance", value: money(account?.totalWalletBalance), note: "Connected wallet value" },
                  { label: "Unrealized P/L", value: money(account?.totalPerpUPL), note: `${positions.length} open USDT position${positions.length === 1 ? "" : "s"}` },
                ].map((item, index) => (
                  <div key={item.label} className={`relative overflow-hidden rounded-2xl border p-5 ${index === 0 ? "border-blue-400/20 bg-gradient-to-br from-blue-500/14 via-[#0a1220] to-[#0a1220]" : "border-white/8 bg-[#0a1220]"}`}>
                    <p className="text-xs text-slate-500">{item.label}</p>
                    <p className={`mt-2 font-mono text-2xl font-semibold ${item.label === "Unrealized P/L" && (account?.totalPerpUPL || 0) < 0 ? "text-red-300" : item.label === "Unrealized P/L" && (account?.totalPerpUPL || 0) > 0 ? "text-emerald-300" : "text-white"}`}>{item.value}</p>
                    <p className="mt-2 text-[11px] text-slate-600">{item.note}</p>
                  </div>
                ))}
              </section>

              <section className="mt-6 grid gap-6 xl:grid-cols-[.8fr_1.2fr]">
                <div className="overflow-hidden rounded-[1.75rem] border border-white/8 bg-[#0a1220]">
                  <div className="flex items-center justify-between border-b border-white/8 px-5 py-4">
                    <div><h2 className="font-semibold text-white">Assets</h2><p className="mt-1 text-xs text-slate-500">Non-zero Unified account assets</p></div>
                    <span className="text-[10px] uppercase tracking-[.15em] text-slate-600">USD value</span>
                  </div>
                  <div className="divide-y divide-white/6">
                    {(account?.assets || []).slice(0, 12).map((asset) => (
                      <div key={asset.coin} className="flex items-center justify-between gap-4 px-5 py-3.5">
                        <div>
                          <p className="text-sm font-semibold text-slate-200">{asset.coin}</p>
                          <p className="mt-0.5 font-mono text-[11px] text-slate-600">{asset.walletBalance.toLocaleString(undefined, { maximumFractionDigits: 8 })}</p>
                        </div>
                        <p className="font-mono text-sm text-slate-300">{money(asset.usdValue)}</p>
                      </div>
                    ))}
                    {(account?.assets || []).length === 0 && <div className="px-5 py-12 text-center text-sm text-slate-600">No funded assets yet.</div>}
                  </div>
                </div>

                <div className="overflow-hidden rounded-[1.75rem] border border-white/8 bg-[#0a1220]">
                  <div className="flex items-center justify-between border-b border-white/8 px-5 py-4">
                    <div><h2 className="font-semibold text-white">Open positions</h2><p className="mt-1 text-xs text-slate-500">Real USDT perpetual positions reported by Bybit</p></div>
                    <span className="rounded-full border border-emerald-400/15 bg-emerald-400/8 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[.12em] text-emerald-300">Live sync</span>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[680px] text-left text-sm">
                      <thead className="border-b border-white/7 text-[10px] uppercase tracking-[.12em] text-slate-600">
                        <tr><th className="px-5 py-3 font-medium">Symbol</th><th className="px-4 py-3 font-medium">Side</th><th className="px-4 py-3 font-medium">Size</th><th className="px-4 py-3 font-medium">Entry</th><th className="px-4 py-3 font-medium">Mark</th><th className="px-4 py-3 font-medium">P/L</th></tr>
                      </thead>
                      <tbody className="divide-y divide-white/6">
                        {positions.map((position) => (
                          <tr key={`${position.symbol}-${position.side}`}>
                            <td className="px-5 py-3.5 font-semibold text-slate-200">{position.symbol}</td>
                            <td className={`px-4 py-3.5 font-medium ${position.side.toLowerCase() === "buy" ? "text-emerald-300" : "text-red-300"}`}>{position.side}</td>
                            <td className="px-4 py-3.5 font-mono text-slate-400">{position.size}</td>
                            <td className="px-4 py-3.5 font-mono text-slate-400">{position.avgPrice.toLocaleString()}</td>
                            <td className="px-4 py-3.5 font-mono text-slate-400">{position.markPrice.toLocaleString()}</td>
                            <td className={`px-4 py-3.5 font-mono font-medium ${position.unrealisedPnl >= 0 ? "text-emerald-300" : "text-red-300"}`}>{money(position.unrealisedPnl)}</td>
                          </tr>
                        ))}
                        {positions.length === 0 && <tr><td colSpan={6} className="px-5 py-14 text-center text-sm text-slate-600">No open USDT perpetual positions right now.</td></tr>}
                      </tbody>
                    </table>
                  </div>
                </div>
              </section>

              <section className="mt-6 flex flex-col justify-between gap-4 rounded-2xl border border-white/8 bg-white/[.025] p-5 sm:flex-row sm:items-center">
                <div>
                  <p className="text-sm font-medium text-slate-200">Connected with {data?.apiKeyHint || "read-only API"}</p>
                  <p className="mt-1 text-xs text-slate-600">Last synced {data?.lastSyncedAt ? new Date(data.lastSyncedAt).toLocaleString() : "just now"}. TrustPoint cannot withdraw or place orders with this connection.</p>
                </div>
                <button onClick={disconnect} disabled={disconnecting} className="rounded-xl border border-red-400/15 bg-red-400/7 px-4 py-2.5 text-sm font-semibold text-red-300 transition hover:bg-red-400/12 disabled:opacity-50">{disconnecting ? "Disconnecting…" : "Disconnect Bybit"}</button>
              </section>
            </>
          )}
        </div>
      </main>
    </AppShell>
  );
}
