"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { AppShell } from "@/components/AppShell";

type CopyConfig = {
  enabled: boolean;
  masterName: string;
  bybitUrl: string;
  connected: boolean;
};

type TradingAccount = {
  connected: boolean;
  syncError?: string;
  account?: {
    totalEquity: number;
    totalWalletBalance: number;
    totalAvailableBalance: number;
    totalPerpUPL: number;
  };
  positions?: Array<{ symbol: string; side: string; size: number; unrealisedPnl: number }>;
};

const stats = [
  { label: "30D ROI", value: "—", hint: "Available after verified live history" },
  { label: "Win rate", value: "—", hint: "Calculated from closed trades" },
  { label: "Max drawdown", value: "—", hint: "Risk history not available yet" },
  { label: "Followers", value: "—", hint: "Shown from verified strategy data later" },
];

const safeguards = [
  {
    title: "Real account balance",
    text: "Connect a read-only Bybit account and TrustPoint mirrors the real wallet equity and supported positions instead of creating a fake trading balance.",
  },
  {
    title: "Execution stays on Bybit",
    text: "Copy orders are confirmed and executed on Bybit. TrustPoint never pretends an order was filled when the execution provider did not fill it.",
  },
  {
    title: "Read-only connection",
    text: "TrustPoint rejects API keys that are not Read-Only, so the connected key cannot place orders or withdraw funds.",
  },
];

const money = (value = 0) =>
  `$${value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

function CrownMark() {
  return (
    <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl border border-amber-300/25 bg-gradient-to-br from-amber-300/15 via-slate-900 to-blue-500/10 shadow-[0_18px_50px_rgba(0,0,0,.32)]">
      <svg viewBox="0 0 48 48" className="h-8 w-8" fill="none" aria-hidden="true">
        <path d="M8 16l9 7 7-12 7 12 9-7-4 20H12L8 16Z" stroke="currentColor" strokeWidth="2.4" className="text-amber-300" />
        <path d="M14 32h20" stroke="currentColor" strokeWidth="2.4" className="text-blue-300" />
      </svg>
      <span className="absolute -right-2 -top-2 rounded-full border border-amber-200/30 bg-amber-300 px-2 py-1 text-[9px] font-black tracking-[.14em] text-slate-950">PRO</span>
    </div>
  );
}

function PerformanceGraph() {
  return (
    <div className="relative h-56 overflow-hidden rounded-2xl border border-white/8 bg-[#08111f]">
      <div className="absolute inset-0 opacity-40 [background-image:linear-gradient(rgba(148,163,184,.09)_1px,transparent_1px),linear-gradient(90deg,rgba(148,163,184,.09)_1px,transparent_1px)] [background-size:48px_48px]" />
      <div className="absolute left-5 top-5 z-10">
        <p className="text-xs uppercase tracking-[.18em] text-slate-500">Performance curve</p>
        <p className="mt-1 text-sm font-medium text-slate-300">Waiting for verified live history</p>
      </div>
      <svg viewBox="0 0 800 260" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-[72%] w-full" aria-hidden="true">
        <defs>
          <linearGradient id="copyLine" x1="0" x2="1">
            <stop offset="0%" stopColor="#60a5fa" stopOpacity=".18" />
            <stop offset="58%" stopColor="#60a5fa" stopOpacity=".5" />
            <stop offset="100%" stopColor="#fbbf24" stopOpacity=".9" />
          </linearGradient>
          <linearGradient id="copyFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3b82f6" stopOpacity=".16" />
            <stop offset="100%" stopColor="#3b82f6" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d="M0 190 C110 188 160 180 235 184 C325 188 350 171 430 174 C520 176 575 162 640 165 C705 168 748 153 800 157 L800 260 L0 260 Z" fill="url(#copyFill)" />
        <path d="M0 190 C110 188 160 180 235 184 C325 188 350 171 430 174 C520 176 575 162 640 165 C705 168 748 153 800 157" fill="none" stroke="url(#copyLine)" strokeWidth="3" strokeDasharray="9 10" />
      </svg>
      <div className="absolute bottom-4 left-5 right-5 flex items-center justify-between text-[10px] uppercase tracking-[.14em] text-slate-600">
        <span>First trade</span>
        <span>Live history</span>
      </div>
    </div>
  );
}

export default function CopyTradingPage() {
  const [config, setConfig] = useState<CopyConfig | null>(null);
  const [tradingAccount, setTradingAccount] = useState<TradingAccount | null>(null);
  const [copyOpen, setCopyOpen] = useState(false);

  useEffect(() => {
    fetch("/api/copy-trading/config", { cache: "no-store" })
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => data && setConfig(data))
      .catch(() => null);

    fetch("/api/bybit/account", { cache: "no-store" })
      .then(async (response) => {
        const body = await response.json();
        if (!response.ok && !body.connected) return { connected: false };
        return body;
      })
      .then((data) => setTradingAccount(data))
      .catch(() => setTradingAccount({ connected: false }));
  }, []);

  const active = Boolean(config?.enabled && config?.connected);
  const accountConnected = Boolean(tradingAccount?.connected && tradingAccount?.account);
  const masterName = config?.masterName || "Featured Bybit Trader";
  const statusLabel = active ? "Strategy ready" : "Strategy unavailable";
  const statusTone = active
    ? "border-emerald-400/25 bg-emerald-400/10 text-emerald-300"
    : "border-amber-300/25 bg-amber-300/10 text-amber-200";

  const platformUrl = useMemo(() => config?.bybitUrl || "", [config?.bybitUrl]);

  const continueToBybit = () => {
    if (!platformUrl || !accountConnected) return;
    window.open(platformUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <AppShell>
      <main className="min-h-[calc(100vh-3.5rem)] bg-[#050914] text-slate-100">
        <div className="relative overflow-hidden border-b border-white/8">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_12%_18%,rgba(37,99,235,.2),transparent_30rem),radial-gradient(circle_at_86%_18%,rgba(245,158,11,.10),transparent_24rem),linear-gradient(135deg,#030712_0%,#07111f_48%,#070b15_100%)]" />
          <div className="absolute inset-0 opacity-35 [background-image:linear-gradient(rgba(148,163,184,.06)_1px,transparent_1px),linear-gradient(90deg,rgba(148,163,184,.06)_1px,transparent_1px)] [background-size:58px_58px]" />

          <div className="relative mx-auto max-w-7xl px-5 py-14 sm:px-8 lg:px-10 lg:py-20">
            <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_.95fr]">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full border border-blue-300/15 bg-blue-400/8 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[.18em] text-blue-200">
                  <span className="h-1.5 w-1.5 rounded-full bg-blue-300 shadow-[0_0_14px_rgba(96,165,250,.9)]" />
                  TrustPoint Copy
                </div>
                <h1 className="mt-6 max-w-3xl text-4xl font-semibold tracking-[-.04em] text-white sm:text-5xl lg:text-6xl">Follow conviction. Keep your real balance visible.</h1>
                <p className="mt-5 max-w-2xl text-base leading-7 text-slate-400 sm:text-lg">Connect your own Bybit account to TrustPoint, follow an active Master Trader, and return here to see the real trading equity and supported open positions.</p>

                <div className="mt-8 flex flex-wrap gap-3">
                  <button onClick={() => setCopyOpen(true)} className="rounded-xl bg-gradient-to-r from-blue-600 via-blue-500 to-indigo-500 px-5 py-3 text-sm font-semibold text-white shadow-[0_15px_40px_rgba(37,99,235,.28)] transition hover:-translate-y-0.5">Start copying</button>
                  <Link href="/bybit" className="rounded-xl border border-white/10 bg-white/5 px-5 py-3 text-sm font-semibold text-slate-200 transition hover:border-white/20 hover:bg-white/8">{accountConnected ? "View trading account" : "Connect Bybit"}</Link>
                </div>

                <div className="mt-8 flex flex-wrap gap-x-7 gap-y-3 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-2"><span className="text-emerald-300">✓</span> Real Bybit equity</span>
                  <span className="inline-flex items-center gap-2"><span className="text-emerald-300">✓</span> Read-only API connection</span>
                  <span className="inline-flex items-center gap-2"><span className="text-emerald-300">✓</span> External trade execution</span>
                </div>
              </div>

              <div className="relative">
                <div className="absolute -inset-6 rounded-[2.5rem] bg-blue-500/8 blur-3xl" />
                <div className="relative rounded-[2rem] border border-white/10 bg-white/[.045] p-5 shadow-[0_35px_100px_rgba(0,0,0,.45)] backdrop-blur-xl sm:p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-4"><CrownMark /><div><p className="text-xs uppercase tracking-[.18em] text-slate-500">Featured master trader</p><h2 className="mt-1 text-2xl font-semibold tracking-tight text-white">{masterName}</h2><p className="mt-1 text-xs text-slate-500">Bybit Classic · Master Trader</p></div></div>
                    <span className={`shrink-0 rounded-full border px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[.12em] ${statusTone}`}>{statusLabel}</span>
                  </div>

                  <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {stats.map((stat) => <div key={stat.label} className="rounded-2xl border border-white/7 bg-black/20 p-3.5"><p className="text-[10px] uppercase tracking-[.12em] text-slate-500">{stat.label}</p><p className="mt-2 text-xl font-semibold text-white">{stat.value}</p></div>)}
                  </div>

                  <div className={`mt-5 rounded-2xl border p-4 ${accountConnected ? "border-emerald-300/15 bg-emerald-300/[.045]" : "border-amber-300/12 bg-amber-300/[.045]"}`}>
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-medium text-slate-200">Your connected trading balance</p>
                        <p className="mt-1 text-xs leading-5 text-slate-500">{accountConnected ? `${money(tradingAccount?.account?.totalEquity)} real Bybit equity · ${tradingAccount?.positions?.length || 0} open supported position${(tradingAccount?.positions?.length || 0) === 1 ? "" : "s"}.` : "Connect a read-only Bybit API key so the real account balance and positions appear inside TrustPoint."}</p>
                      </div>
                      <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${accountConnected ? "bg-emerald-400 shadow-[0_0_14px_rgba(52,211,153,.8)]" : "bg-amber-300 shadow-[0_0_14px_rgba(252,211,77,.7)]"}`} />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <section className="mx-auto max-w-7xl px-5 pt-10 sm:px-8 lg:px-10">
          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-2xl border border-white/8 bg-[#0a1220] p-5"><p className="text-[10px] uppercase tracking-[.15em] text-slate-600">Step 01</p><h3 className="mt-2 font-semibold text-white">Connect your Bybit account</h3><p className="mt-2 text-sm leading-6 text-slate-500">TrustPoint accepts only a read-only API key and mirrors the real trading account data.</p></div>
            <div className="rounded-2xl border border-white/8 bg-[#0a1220] p-5"><p className="text-[10px] uppercase tracking-[.15em] text-slate-600">Step 02</p><h3 className="mt-2 font-semibold text-white">Choose the active trader</h3><p className="mt-2 text-sm leading-6 text-slate-500">Continue to the verified Bybit Master Trader profile and review the amount and risk settings.</p></div>
            <div className="rounded-2xl border border-white/8 bg-[#0a1220] p-5"><p className="text-[10px] uppercase tracking-[.15em] text-slate-600">Step 03</p><h3 className="mt-2 font-semibold text-white">Track it on TrustPoint</h3><p className="mt-2 text-sm leading-6 text-slate-500">Come back to TrustPoint to sync the real equity, assets and supported positions from Bybit.</p></div>
          </div>
        </section>

        <section id="master-trader" className="mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:px-10 lg:py-16">
          <div className="grid gap-6 lg:grid-cols-[1.15fr_.85fr]">
            <div className="rounded-[2rem] border border-white/8 bg-[#0a1220] p-5 sm:p-6">
              <div className="mb-5 flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs uppercase tracking-[.18em] text-blue-300">Strategy performance</p><h2 className="mt-2 text-2xl font-semibold tracking-tight text-white">Verified history only</h2></div><div className="flex rounded-xl border border-white/8 bg-black/20 p-1 text-xs text-slate-500"><span className="rounded-lg bg-white/8 px-3 py-1.5 text-slate-200">30D</span><span className="px-3 py-1.5">90D</span><span className="px-3 py-1.5">All</span></div></div>
              <PerformanceGraph />
            </div>

            <div className="rounded-[2rem] border border-white/8 bg-gradient-to-br from-[#0d1625] to-[#080d17] p-5 sm:p-6">
              <p className="text-xs uppercase tracking-[.18em] text-amber-300">Risk profile</p><h2 className="mt-2 text-2xl font-semibold text-white">Designed for clarity</h2>
              <p className="mt-3 text-sm leading-6 text-slate-500">Risk metrics stay neutral until verifiable strategy history is available. The user&apos;s own trading balance comes directly from their connected Bybit account.</p>
              <div className="mt-6 space-y-4">{stats.slice(0, 3).map((stat) => <div key={stat.label}><div className="flex items-center justify-between text-sm"><span className="text-slate-400">{stat.label}</span><span className="font-medium text-slate-200">{stat.value}</span></div><div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/6"><div className="h-full w-[12%] rounded-full bg-gradient-to-r from-blue-500/25 to-amber-300/25" /></div><p className="mt-1.5 text-[11px] text-slate-600">{stat.hint}</p></div>)}</div>
            </div>
          </div>
        </section>

        <section className="border-y border-white/7 bg-white/[.018]">
          <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:px-10"><div className="mb-7 max-w-2xl"><p className="text-xs uppercase tracking-[.18em] text-blue-300">How TrustPoint handles copying</p><h2 className="mt-2 text-3xl font-semibold tracking-tight text-white">Premium interface. Real account data.</h2></div><div className="grid gap-4 md:grid-cols-3">{safeguards.map((item, index) => <article key={item.title} className="rounded-2xl border border-white/8 bg-[#0a1220] p-5"><div className="flex h-9 w-9 items-center justify-center rounded-xl border border-blue-300/15 bg-blue-400/8 text-xs font-bold text-blue-200">0{index + 1}</div><h3 className="mt-5 text-lg font-semibold text-white">{item.title}</h3><p className="mt-2 text-sm leading-6 text-slate-500">{item.text}</p></article>)}</div></div>
        </section>

        <section className="mx-auto max-w-7xl px-5 py-14 sm:px-8 lg:px-10">
          <div className="overflow-hidden rounded-[2rem] border border-blue-300/10 bg-[radial-gradient(circle_at_90%_20%,rgba(245,158,11,.09),transparent_18rem),linear-gradient(135deg,#0a1425,#08101d)] p-6 sm:p-8"><div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center"><div><p className="text-xs uppercase tracking-[.18em] text-amber-300">Connected copy desk</p><h2 className="mt-2 text-2xl font-semibold text-white sm:text-3xl">Your trading money stays real.</h2><p className="mt-3 max-w-2xl text-sm leading-6 text-slate-500">Funds remain in the user&apos;s Bybit account, while TrustPoint mirrors the real equity and positions. Copy execution is confirmed on Bybit.</p></div><button onClick={() => setCopyOpen(true)} className="shrink-0 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-slate-950 transition hover:-translate-y-0.5 hover:bg-blue-50">Start copy setup</button></div></div>
        </section>

        {copyOpen && (
          <div className="fixed inset-0 z-[100] flex items-end justify-center bg-black/70 p-3 backdrop-blur-sm sm:items-center" onMouseDown={(event) => event.currentTarget === event.target && setCopyOpen(false)}>
            <div className="w-full max-w-lg rounded-[1.75rem] border border-white/10 bg-[#09111d] p-5 shadow-[0_35px_120px_rgba(0,0,0,.65)] sm:p-6">
              <div className="flex items-start justify-between gap-4"><div><p className="text-xs uppercase tracking-[.18em] text-blue-300">Copy setup</p><h3 className="mt-2 text-2xl font-semibold text-white">{masterName}</h3></div><button onClick={() => setCopyOpen(false)} className="flex h-9 w-9 items-center justify-center rounded-full border border-white/8 bg-white/5 text-xl text-slate-400 hover:text-white" aria-label="Close copy setup">×</button></div>

              <div className={`mt-6 rounded-2xl border p-4 ${accountConnected ? "border-emerald-400/15 bg-emerald-400/6" : "border-amber-300/15 bg-amber-300/6"}`}><div className="flex items-center justify-between gap-3"><div><p className="text-sm font-medium text-slate-200">TrustPoint trading account</p><p className="mt-1 text-xs text-slate-500">{accountConnected ? `${money(tradingAccount?.account?.totalEquity)} synced from Bybit` : "Connect Bybit before starting the integrated copy flow"}</p></div><span className={`rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[.12em] ${accountConnected ? "border-emerald-400/20 bg-emerald-400/10 text-emerald-300" : "border-amber-300/20 bg-amber-300/10 text-amber-200"}`}>{accountConnected ? "Connected" : "Not connected"}</span></div></div>

              {!accountConnected ? (
                <><p className="mt-5 text-sm leading-6 text-slate-400">First connect the Bybit account that will actually hold the funds and follow the trader. TrustPoint will then be able to show its real equity and positions.</p><Link href="/bybit" className="mt-6 flex w-full items-center justify-center rounded-xl bg-gradient-to-r from-blue-600 to-indigo-500 px-4 py-3.5 text-sm font-semibold text-white">Connect Bybit account</Link></>
              ) : (
                <><div className="mt-5 space-y-3 text-sm leading-6 text-slate-400"><p>Your real funds remain on Bybit. Continue to the Master Trader profile, review allocation and risk, then confirm the copy there.</p><p>After the copy starts, return to TrustPoint and use <strong className="font-semibold text-slate-200">Sync now</strong> to refresh the real balance and supported positions.</p></div><button onClick={continueToBybit} disabled={!active} className="mt-6 w-full rounded-xl bg-gradient-to-r from-blue-600 to-indigo-500 px-4 py-3.5 text-sm font-semibold text-white shadow-[0_14px_35px_rgba(37,99,235,.24)] disabled:cursor-not-allowed disabled:from-slate-700 disabled:to-slate-700 disabled:text-slate-400 disabled:shadow-none">{active ? "Continue securely to Bybit" : "Strategy link unavailable"}</button></>
              )}
              <p className="mt-3 text-center text-[11px] leading-5 text-slate-600">TrustPoint&apos;s API connection is read-only and cannot withdraw or place orders.</p>
            </div>
          </div>
        )}
      </main>
    </AppShell>
  );
}
