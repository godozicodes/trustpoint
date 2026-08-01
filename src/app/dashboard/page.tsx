"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { TradingViewWidget } from "@/components/TradingViewWidget";

type Summary = {
  user: { fullName: string; email: string; balance: number };
  totals: { completedDeposits: number; completedWithdrawals: number };
  deposits: Array<{ id: string; amount: number; status: string; createdAt: string; method: { name: string; symbol: string } }>;
  withdrawals: Array<{ id: string; amount: number; status: string; createdAt: string; method: { name: string; symbol: string } }>;
  trades: Array<{ id: string; symbol: string; side: string; quantity: number; price: number; total: number; status: string; createdAt: string }>;
};

const advancedChartConfig = {
  autosize: true,
  symbol: "BITSTAMP:BTCUSD",
  interval: "60",
  timezone: "Etc/UTC",
  theme: "dark",
  style: "1",
  locale: "en",
  backgroundColor: "rgba(11, 14, 17, 1)",
  gridColor: "rgba(42, 46, 57, 0.32)",
  allow_symbol_change: true,
  calendar: false,
  hide_side_toolbar: false,
  support_host: "https://www.tradingview.com",
};

const marketOverviewConfig = {
  colorTheme: "dark",
  dateRange: "1D",
  showChart: true,
  locale: "en",
  width: "100%",
  height: "100%",
  isTransparent: true,
  showSymbolLogo: true,
  showFloatingTooltip: false,
  tabs: [
    { title: "Crypto", symbols: [
      { s: "BITSTAMP:BTCUSD", d: "Bitcoin" },
      { s: "BITSTAMP:ETHUSD", d: "Ethereum" },
      { s: "BINANCE:SOLUSDT", d: "Solana" },
      { s: "BINANCE:BNBUSDT", d: "BNB" },
    ] },
    { title: "Forex", symbols: [
      { s: "FX:EURUSD", d: "EUR / USD" },
      { s: "FX:GBPUSD", d: "GBP / USD" },
      { s: "FX:USDJPY", d: "USD / JPY" },
      { s: "FX:AUDUSD", d: "AUD / USD" },
    ] },
    { title: "Indices", symbols: [
      { s: "FOREXCOM:SPXUSD", d: "S&P 500" },
      { s: "FOREXCOM:NSXUSD", d: "Nasdaq 100" },
      { s: "FOREXCOM:DJI", d: "Dow 30" },
      { s: "INDEX:DEU40", d: "DAX 40" },
    ] },
  ],
};

const money = (value: number) => `$${value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export default function DashboardPage() {
  const router = useRouter();
  const [summary, setSummary] = useState<Summary | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/account/summary")
      .then(async (res) => {
        const data = await res.json();
        if (res.status === 401) {
          router.replace("/login");
          return null;
        }
        if (!res.ok) throw new Error(data.error || "Could not load account");
        return data;
      })
      .then((data) => data && setSummary(data))
      .catch((err) => setError(err.message));
  }, [router]);

  const activity = useMemo(() => {
    if (!summary) return [];
    return [
      ...summary.deposits.map((item) => ({ id: `deposit-${item.id}`, label: `Deposit · ${item.method.name}`, amount: item.amount, status: item.status, date: item.createdAt, direction: "in" })),
      ...summary.withdrawals.map((item) => ({ id: `withdrawal-${item.id}`, label: `Withdrawal · ${item.method.name}`, amount: item.amount, status: item.status, date: item.createdAt, direction: "out" })),
      ...summary.trades.map((item) => ({ id: `trade-${item.id}`, label: `${item.side === "buy" ? "Bought" : "Sold"} ${item.quantity} ${item.symbol}`, amount: item.total, status: item.status, date: item.createdAt, direction: item.side === "buy" ? "out" : "in" })),
    ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 8);
  }, [summary]);

  const netFunded = summary ? summary.totals.completedDeposits - summary.totals.completedWithdrawals : 0;

  return (
    <AppShell>
      <main className="w-full space-y-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        {error && <p className="rounded-xl bg-red-500/10 p-4 text-sm text-red-500">{error}</p>}
        {!summary ? (
          <div className="py-24 text-center text-muted">Loading your workspace…</div>
        ) : (
          <>
            <section className="flex flex-col justify-between gap-4 xl:flex-row xl:items-end">
              <div>
                <div className="mb-2 flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-muted">
                  Account overview <span className="h-1 w-1 rounded-full bg-muted" /> Live
                </div>
                <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Welcome, {summary.user.fullName.split(" ")[0]}</h1>
                <p className="mt-2 text-sm text-muted">Your account activity and live market view in one place.</p>
              </div>
              <div className="flex gap-2">
                <Link href="/deposit" className="rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-accent-hover">Add funds</Link>
                <Link href="/withdraw" className="rounded-xl border border-card-border bg-card px-5 py-2.5 text-sm font-semibold transition hover:border-accent/40">Withdraw</Link>
              </div>
            </section>

            <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {[
                { label: "Available balance", value: money(summary.user.balance), note: "Ready balance", accent: true },
                { label: "Completed deposits", value: money(summary.totals.completedDeposits), note: "Approved funding" },
                { label: "Completed withdrawals", value: money(summary.totals.completedWithdrawals), note: "Processed requests" },
                { label: "Net funded", value: money(netFunded), note: `${summary.trades.length} trades recorded` },
              ].map((stat) => (
                <div key={stat.label} className={`relative overflow-hidden rounded-2xl border p-5 ${stat.accent ? "border-accent/25 bg-gradient-to-br from-accent/15 via-card to-card" : "border-card-border bg-card"}`}>
                  {stat.accent && <div className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-accent/15 blur-2xl" />}
                  <p className="text-xs font-medium text-muted">{stat.label}</p>
                  <p className="mt-2 font-mono text-2xl font-semibold tracking-tight">{stat.value}</p>
                  <p className="mt-2 text-[11px] text-muted">{stat.note}</p>
                </div>
              ))}
            </section>

            <section className="grid gap-6 xl:grid-cols-[minmax(0,1.65fr)_minmax(300px,0.75fr)]">
              <div className="overflow-hidden rounded-2xl border border-card-border bg-[#0b0e11] shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-4 text-white">
                  <div>
                    <h2 className="font-semibold">Live market chart</h2>
                    <p className="mt-0.5 text-xs text-slate-400">Choose any symbol inside the chart</p>
                  </div>
                  <Link href="/trade" className="rounded-lg border border-white/10 px-3 py-1.5 text-xs text-slate-300 hover:bg-white/5">Open markets</Link>
                </div>
                <div className="h-[440px]">
                  <TradingViewWidget title="Live market chart" script="advanced-chart" config={advancedChartConfig} />
                </div>
              </div>

              <div className="space-y-6">
                <div className="rounded-2xl border border-card-border bg-card p-5">
                  <h2 className="font-semibold">Quick actions</h2>
                  <div className="mt-4 grid grid-cols-2 gap-3">
                    <Link href="/deposit" className="group rounded-xl border border-card-border p-4 transition hover:border-accent/40 hover:bg-accent/5">
                      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-success/10 text-success">↓</span>
                      <p className="mt-3 text-sm font-semibold">Deposit</p>
                      <p className="mt-1 text-[11px] text-muted">Add account funds</p>
                    </Link>
                    <Link href="/withdraw" className="group rounded-xl border border-card-border p-4 transition hover:border-accent/40 hover:bg-accent/5">
                      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent/10 text-accent">↑</span>
                      <p className="mt-3 text-sm font-semibold">Withdraw</p>
                      <p className="mt-1 text-[11px] text-muted">Request a payout</p>
                    </Link>
                  </div>
                </div>

                <div className="rounded-2xl border border-card-border bg-card p-5">
                  <div className="flex items-center justify-between">
                    <h2 className="font-semibold">Funds allocation</h2>
                    <span className="text-xs text-muted">USD</span>
                  </div>
                  <div className="mt-5 flex items-center gap-4">
                    <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[conic-gradient(var(--accent)_0deg,var(--accent)_360deg)] p-2">
                      <div className="flex h-full w-full items-center justify-center rounded-full bg-card text-xs font-semibold">100%</div>
                    </div>
                    <div>
                      <p className="text-sm font-medium">Available cash</p>
                      <p className="mt-1 font-mono text-sm">{money(summary.user.balance)}</p>
                      <p className="mt-1 text-[11px] text-muted">Holdings appear after recorded trades.</p>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            <section className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(360px,0.9fr)]">
              <div className="overflow-hidden rounded-2xl border border-card-border bg-card">
                <div className="flex items-center justify-between border-b border-card-border px-5 py-4">
                  <div><h2 className="font-semibold">Recent activity</h2><p className="mt-0.5 text-xs text-muted">Verified account events</p></div>
                </div>
                <div className="divide-y divide-card-border">
                  {activity.map((item) => (
                    <div key={item.id} className="flex items-center gap-3 px-5 py-3.5 text-sm">
                      <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm ${item.direction === "in" ? "bg-success/10 text-success" : "bg-accent/10 text-accent"}`}>{item.direction === "in" ? "↓" : "↑"}</span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-medium">{item.label}</p>
                        <p className="mt-0.5 text-[11px] text-muted">{new Date(item.date).toLocaleString()}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-mono text-xs">{money(item.amount)}</p>
                        <p className="mt-0.5 text-[10px] capitalize text-muted">{item.status}</p>
                      </div>
                    </div>
                  ))}
                  {activity.length === 0 && <div className="px-5 py-14 text-center"><p className="text-sm font-medium">No account activity yet</p><p className="mt-1 text-xs text-muted">Completed deposits and withdrawals will appear here.</p></div>}
                </div>
              </div>

              <div className="overflow-hidden rounded-2xl border border-card-border bg-[#0b0e11]">
                <div className="border-b border-white/10 px-5 py-4 text-white"><h2 className="font-semibold">Market overview</h2><p className="mt-0.5 text-xs text-slate-400">Crypto, forex and major indices</p></div>
                <div className="h-[460px]"><TradingViewWidget title="Market overview" script="market-overview" config={marketOverviewConfig} /></div>
              </div>
            </section>
          </>
        )}
      </main>
    </AppShell>
  );
}
