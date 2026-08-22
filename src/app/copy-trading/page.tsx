"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";

type CopyConfig = {
  enabled: boolean;
  masterName: string;
  bybitUrl: string;
  connected: boolean;
};

type TradingAccount = {
  connected: boolean;
  tradeEnabled?: boolean;
  withdrawalsEnabled?: boolean;
  syncError?: string;
  copyTrading?: {
    classicEquity: number;
    totalCopyTradingEquity: number;
    availableFromOverview: boolean;
  };
  overview?: {
    totalEquity: number;
    fundingEquity: number;
    unifiedEquity: number;
  };
  positions?: Array<{
    symbol: string;
    side: string;
    size: number;
    unrealisedPnl: number;
  }>;
};

const money = (value = 0) =>
  `$${value.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const stats = [
  { label: "30D ROI", value: "—", note: "Verified history only" },
  { label: "Win rate", value: "—", note: "Verified history only" },
  { label: "Max drawdown", value: "—", note: "Verified history only" },
  { label: "Followers", value: "—", note: "Verified history only" },
];

function TraderMark() {
  return (
    <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl border border-amber-300/25 bg-gradient-to-br from-amber-300/15 via-slate-900 to-blue-500/10 shadow-[0_18px_50px_rgba(0,0,0,.32)]">
      <svg viewBox="0 0 48 48" className="h-8 w-8" fill="none" aria-hidden="true">
        <path d="M8 16l9 7 7-12 7 12 9-7-4 20H12L8 16Z" stroke="currentColor" strokeWidth="2.4" className="text-amber-300" />
        <path d="M14 32h20" stroke="currentColor" strokeWidth="2.4" className="text-blue-300" />
      </svg>
      <span className="absolute -right-2 -top-2 rounded-full border border-amber-200/30 bg-amber-300 px-2 py-1 text-[9px] font-black tracking-[.14em] text-slate-950">LIVE</span>
    </div>
  );
}

function PerformancePlaceholder() {
  return (
    <div className="relative h-56 overflow-hidden rounded-2xl border border-white/8 bg-[#08111f]">
      <div className="absolute inset-0 opacity-40 [background-image:linear-gradient(rgba(148,163,184,.09)_1px,transparent_1px),linear-gradient(90deg,rgba(148,163,184,.09)_1px,transparent_1px)] [background-size:48px_48px]" />
      <div className="absolute left-5 top-5 z-10">
        <p className="text-xs uppercase tracking-[.18em] text-slate-500">Performance</p>
        <p className="mt-1 text-sm font-medium text-slate-300">Waiting for verifiable trader history</p>
      </div>
      <svg viewBox="0 0 800 260" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-[72%] w-full" aria-hidden="true">
        <defs>
          <linearGradient id="copy-line" x1="0" x2="1">
            <stop offset="0%" stopColor="#60a5fa" stopOpacity=".18" />
            <stop offset="60%" stopColor="#60a5fa" stopOpacity=".5" />
            <stop offset="100%" stopColor="#fbbf24" stopOpacity=".9" />
          </linearGradient>
        </defs>
        <path d="M0 190 C110 188 160 180 235 184 C325 188 350 171 430 174 C520 176 575 162 640 165 C705 168 748 153 800 157" fill="none" stroke="url(#copy-line)" strokeWidth="3" strokeDasharray="9 10" />
      </svg>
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

  const strategyReady = Boolean(config?.enabled && config?.connected && config?.bybitUrl);
  const accountConnected = Boolean(tradingAccount?.connected && tradingAccount?.tradeEnabled);
  const copyOverviewAvailable = Boolean(tradingAccount?.copyTrading?.availableFromOverview);
  const copyEquity = tradingAccount?.copyTrading?.classicEquity || 0;
  const masterName = config?.masterName || "Featured Bybit Trader";

  const openTrader = () => {
    if (!strategyReady || !accountConnected || !config?.bybitUrl) return;
    window.open(config.bybitUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <AppShell>
      <main className="min-h-[calc(100vh-3.5rem)] bg-[#050914] text-slate-100">
        <section className="relative overflow-hidden border-b border-white/8">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_12%_18%,rgba(37,99,235,.24),transparent_30rem),radial-gradient(circle_at_88%_20%,rgba(245,158,11,.10),transparent_24rem),linear-gradient(135deg,#030712_0%,#07111f_48%,#070b15_100%)]" />
          <div className="absolute inset-0 opacity-35 [background-image:linear-gradient(rgba(148,163,184,.06)_1px,transparent_1px),linear-gradient(90deg,rgba(148,163,184,.06)_1px,transparent_1px)] [background-size:58px_58px]" />

          <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-5 py-14 sm:px-8 lg:grid-cols-[1.05fr_.95fr] lg:px-10 lg:py-20">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-blue-300/15 bg-blue-400/8 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[.18em] text-blue-200">
                <span className="h-1.5 w-1.5 rounded-full bg-blue-300 shadow-[0_0_14px_rgba(96,165,250,.9)]" />
                TrustPoint Copy
              </div>
              <h1 className="mt-6 max-w-3xl text-4xl font-semibold tracking-[-.04em] text-white sm:text-5xl lg:text-6xl">Copy on Bybit or Binance. Track the real account on TrustPoint.</h1>
              <p className="mt-5 max-w-2xl text-base leading-7 text-slate-400 sm:text-lg">
                Choose the exchange you already use. TrustPoint accepts trading-enabled API connections for the trading layer, while external withdrawal and transfer permissions stay blocked.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <button onClick={() => setCopyOpen(true)} className="rounded-xl bg-gradient-to-r from-blue-600 via-blue-500 to-indigo-500 px-5 py-3 text-sm font-semibold text-white shadow-[0_15px_40px_rgba(37,99,235,.28)] transition hover:-translate-y-0.5">Copy with Bybit</button>
                <Link href="/copy-trading/binance" className="rounded-xl bg-gradient-to-r from-amber-400 to-yellow-500 px-5 py-3 text-sm font-bold text-slate-950 shadow-[0_15px_38px_rgba(245,158,11,.18)] transition hover:-translate-y-0.5">Copy with Binance</Link>
                <Link href="/exchanges" className="rounded-xl border border-white/10 bg-white/5 px-5 py-3 text-sm font-semibold text-slate-200 transition hover:bg-white/8">Exchange Accounts</Link>
              </div>
            </div>

            <div className="relative">
              <div className="absolute -inset-6 rounded-[2.5rem] bg-blue-500/8 blur-3xl" />
              <div className="relative rounded-[2rem] border border-white/10 bg-white/[.045] p-5 shadow-[0_35px_100px_rgba(0,0,0,.45)] backdrop-blur-xl sm:p-6">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <TraderMark />
                    <div>
                      <p className="text-xs uppercase tracking-[.18em] text-slate-500">Featured Bybit Master Trader</p>
                      <h2 className="mt-1 text-2xl font-semibold tracking-tight text-white">{masterName}</h2>
                      <p className="mt-1 text-xs text-slate-500">Bybit Classic · external execution</p>
                    </div>
                  </div>
                  <span className={`shrink-0 rounded-full border px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[.12em] ${strategyReady ? "border-emerald-400/25 bg-emerald-400/10 text-emerald-300" : "border-amber-300/25 bg-amber-300/10 text-amber-200"}`}>{strategyReady ? "Strategy ready" : "Unavailable"}</span>
                </div>

                <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {stats.map((stat) => (
                    <div key={stat.label} className="rounded-2xl border border-white/7 bg-black/20 p-3.5">
                      <p className="text-[10px] uppercase tracking-[.12em] text-slate-500">{stat.label}</p>
                      <p className="mt-2 text-xl font-semibold text-white">{stat.value}</p>
                    </div>
                  ))}
                </div>

                <div className={`mt-5 rounded-2xl border p-4 ${accountConnected ? "border-emerald-300/15 bg-emerald-300/[.045]" : "border-amber-300/12 bg-amber-300/[.045]"}`}>
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="text-sm font-medium text-slate-200">Your Bybit Copy Trading Classic equity</p>
                      {!accountConnected ? (
                        <p className="mt-1 text-xs leading-5 text-slate-500">Connect or replace Bybit with a trading-enabled API key to use the integrated trading layer.</p>
                      ) : copyOverviewAvailable ? (
                        <p className="mt-1 font-mono text-2xl font-semibold text-emerald-300">{money(copyEquity)}</p>
                      ) : (
                        <p className="mt-1 text-xs leading-5 text-amber-200">Connected, but Bybit Asset Overview is unavailable for this account.</p>
                      )}
                    </div>
                    <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${accountConnected ? "bg-emerald-400 shadow-[0_0_14px_rgba(52,211,153,.8)]" : "bg-amber-300"}`} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-5 py-10 sm:px-8 lg:px-10">
          <div className="grid gap-4 md:grid-cols-2">
            <Link href="/copy-trading" className="rounded-2xl border border-blue-400/15 bg-gradient-to-br from-blue-500/10 to-[#0a1220] p-5 transition hover:border-blue-400/30">
              <div className="flex items-center justify-between gap-4"><div><p className="text-xs uppercase tracking-[.16em] text-blue-300">Bybit</p><h2 className="mt-2 text-xl font-semibold text-white">Featured trader connection</h2><p className="mt-2 text-sm leading-6 text-slate-500">Use the active Bybit trader already connected to TrustPoint and track Copy Trading Classic equity.</p></div><span className="text-2xl text-blue-300">→</span></div>
            </Link>
            <Link href="/copy-trading/binance" className="rounded-2xl border border-amber-300/15 bg-gradient-to-br from-amber-300/8 to-[#0a1220] p-5 transition hover:border-amber-300/30">
              <div className="flex items-center justify-between gap-4"><div><p className="text-xs uppercase tracking-[.16em] text-amber-300">Binance</p><h2 className="mt-2 text-xl font-semibold text-white">Spot & Futures lead traders</h2><p className="mt-2 text-sm leading-6 text-slate-500">Connect Binance, open its official Copy Trading marketplace and choose a live lead trader.</p></div><span className="text-2xl text-amber-300">→</span></div>
            </Link>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-5 pb-12 sm:px-8 lg:px-10">
          <div className="grid gap-4 md:grid-cols-3">
            {[
              ["01", "Connect an exchange", "Use Exchange Accounts to add an account-reading + trading key for Bybit or Binance. TrustPoint rejects external withdrawal and transfer permissions."],
              ["02", "Choose a copy provider", "Use the featured Bybit trader or browse Binance's official lead-trader marketplace."],
              ["03", "Track real balances", "Return to TrustPoint and sync provider-reported account values instead of displaying invented copy-trading profits."],
            ].map(([number, title, text]) => (
              <article key={number} className="rounded-2xl border border-white/8 bg-[#0a1220] p-5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-blue-300/15 bg-blue-400/8 text-xs font-bold text-blue-200">{number}</div>
                <h3 className="mt-5 text-lg font-semibold text-white">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-500">{text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-5 pb-12 sm:px-8 lg:px-10">
          <div className="grid gap-6 lg:grid-cols-[1.15fr_.85fr]">
            <div className="rounded-[2rem] border border-white/8 bg-[#0a1220] p-5 sm:p-6">
              <div className="mb-5 flex items-end justify-between gap-3">
                <div><p className="text-xs uppercase tracking-[.18em] text-blue-300">Trader performance</p><h2 className="mt-2 text-2xl font-semibold text-white">Verified data only</h2></div>
                <span className="rounded-full border border-white/8 bg-white/5 px-3 py-1.5 text-[10px] uppercase tracking-[.14em] text-slate-500">No fake ROI</span>
              </div>
              <PerformancePlaceholder />
            </div>

            <div className="rounded-[2rem] border border-white/8 bg-gradient-to-br from-[#0d1625] to-[#080d17] p-5 sm:p-6">
              <p className="text-xs uppercase tracking-[.18em] text-amber-300">Bybit account view</p>
              <h2 className="mt-2 text-2xl font-semibold text-white">Two balances, clearly separated.</h2>
              <div className="mt-6 space-y-3">
                <div className="rounded-2xl border border-emerald-400/10 bg-emerald-400/5 p-4">
                  <p className="text-xs text-slate-500">Copy Trading Classic</p>
                  <p className="mt-2 font-mono text-xl font-semibold text-emerald-300">{accountConnected && copyOverviewAvailable ? money(copyEquity) : "—"}</p>
                  <p className="mt-1 text-[11px] text-slate-600">The amount Bybit reports inside Copy Trading Classic.</p>
                </div>
                <div className="rounded-2xl border border-white/8 bg-black/15 p-4">
                  <p className="text-xs text-slate-500">All Bybit assets</p>
                  <p className="mt-2 font-mono text-xl font-semibold text-white">{accountConnected ? money(tradingAccount?.overview?.totalEquity) : "—"}</p>
                  <p className="mt-1 text-[11px] text-slate-600">Total portfolio equity across supported Bybit accounts.</p>
                </div>
              </div>
              <Link href="/exchanges" className="mt-5 inline-flex text-sm font-semibold text-blue-300 hover:text-blue-200">Open Exchange Accounts →</Link>
            </div>
          </div>
        </section>

        <section className="border-y border-white/7 bg-white/[.018]">
          <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:px-10">
            <div className="grid gap-4 md:grid-cols-3">
              <div className="rounded-2xl border border-white/8 bg-[#0a1220] p-5"><h3 className="font-semibold text-white">Money stays at the exchange</h3><p className="mt-2 text-sm leading-6 text-slate-500">TrustPoint mirrors the account. It does not secretly custody connected copy-trading funds.</p></div>
              <div className="rounded-2xl border border-white/8 bg-[#0a1220] p-5"><h3 className="font-semibold text-white">Trading-enabled connections</h3><p className="mt-2 text-sm leading-6 text-slate-500">Trading permission is accepted for the TrustPoint trading layer, while external withdrawals and transfers are rejected.</p></div>
              <div className="rounded-2xl border border-white/8 bg-[#0a1220] p-5"><h3 className="font-semibold text-white">Real execution boundary</h3><p className="mt-2 text-sm leading-6 text-slate-500">Current copy-provider enrollment is confirmed at the exchange; TrustPoint then displays provider-reported account data.</p></div>
            </div>
          </div>
        </section>

        {copyOpen && (
          <div className="fixed inset-0 z-[100] flex items-end justify-center bg-black/70 p-3 backdrop-blur-sm sm:items-center" onMouseDown={(event) => event.currentTarget === event.target && setCopyOpen(false)}>
            <div className="w-full max-w-lg rounded-[1.75rem] border border-white/10 bg-[#09111d] p-5 shadow-[0_35px_120px_rgba(0,0,0,.65)] sm:p-6">
              <div className="flex items-start justify-between gap-4">
                <div><p className="text-xs uppercase tracking-[.18em] text-blue-300">Bybit copy setup</p><h3 className="mt-2 text-2xl font-semibold text-white">{masterName}</h3></div>
                <button onClick={() => setCopyOpen(false)} className="flex h-9 w-9 items-center justify-center rounded-full border border-white/8 bg-white/5 text-xl text-slate-400 hover:text-white" aria-label="Close copy setup">×</button>
              </div>

              <div className={`mt-6 rounded-2xl border p-4 ${accountConnected ? "border-emerald-400/15 bg-emerald-400/6" : "border-amber-300/15 bg-amber-300/6"}`}>
                <p className="text-sm font-medium text-slate-200">Bybit follower account</p>
                <p className="mt-1 text-xs leading-5 text-slate-500">{accountConnected ? `Trade-enabled · Copy Trading Classic equity ${copyOverviewAvailable ? money(copyEquity) : "unavailable"}` : "Trading-enabled connection required"}</p>
              </div>

              {!accountConnected ? (
                <>
                  <p className="mt-5 text-sm leading-6 text-slate-400">Connect or replace the Bybit account with account-reading plus Spot/Contract trading permission. Keep external withdrawal and transfer permissions off.</p>
                  <Link href="/exchanges" className="mt-6 flex w-full items-center justify-center rounded-xl bg-gradient-to-r from-blue-600 to-indigo-500 px-4 py-3.5 text-sm font-semibold text-white">Connect Bybit account</Link>
                </>
              ) : (
                <>
                  <p className="mt-5 text-sm leading-6 text-slate-400">Continue to Bybit, review the copy amount and risk settings, and confirm there. Afterward return to TrustPoint and sync the account.</p>
                  <button onClick={openTrader} disabled={!strategyReady} className="mt-6 w-full rounded-xl bg-gradient-to-r from-blue-600 to-indigo-500 px-4 py-3.5 text-sm font-semibold text-white shadow-[0_14px_35px_rgba(37,99,235,.24)] disabled:cursor-not-allowed disabled:from-slate-700 disabled:to-slate-700 disabled:text-slate-400 disabled:shadow-none">{strategyReady ? "Continue securely to Bybit" : "Strategy unavailable"}</button>
                </>
              )}
              <Link href="/copy-trading/binance" className="mt-3 flex w-full items-center justify-center rounded-xl border border-amber-300/15 bg-amber-300/8 px-4 py-3 text-sm font-semibold text-amber-200">Use Binance instead</Link>
              <p className="mt-3 text-center text-[11px] leading-5 text-slate-600">Trading permission is accepted. External withdrawals and transfers remain blocked.</p>
            </div>
          </div>
        )}
      </main>
    </AppShell>
  );
}
