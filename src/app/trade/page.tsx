"use client";

import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { TradingViewWidget } from "@/components/TradingViewWidget";

const chartConfig = {
  autosize: true,
  symbol: "BITSTAMP:BTCUSD",
  interval: "15",
  timezone: "Etc/UTC",
  theme: "dark",
  style: "1",
  locale: "en",
  backgroundColor: "rgba(11, 14, 17, 1)",
  gridColor: "rgba(42, 46, 57, 0.32)",
  withdateranges: true,
  allow_symbol_change: true,
  save_image: false,
  studies: ["STD;EMA"],
  support_host: "https://www.tradingview.com",
};

const overviewConfig = {
  colorTheme: "dark",
  dateRange: "1D",
  showChart: true,
  locale: "en",
  width: "100%",
  height: "100%",
  isTransparent: true,
  showSymbolLogo: true,
  tabs: [
    { title: "Crypto", symbols: [{ s: "BITSTAMP:BTCUSD", d: "Bitcoin" }, { s: "BITSTAMP:ETHUSD", d: "Ethereum" }, { s: "BINANCE:SOLUSDT", d: "Solana" }, { s: "BINANCE:BNBUSDT", d: "BNB" }] },
    { title: "Forex", symbols: [{ s: "FX:EURUSD", d: "EUR / USD" }, { s: "FX:GBPUSD", d: "GBP / USD" }, { s: "FX:USDJPY", d: "USD / JPY" }, { s: "FX:USDCAD", d: "USD / CAD" }] },
    { title: "Stocks", symbols: [{ s: "NASDAQ:AAPL", d: "Apple" }, { s: "NASDAQ:NVDA", d: "NVIDIA" }, { s: "NASDAQ:MSFT", d: "Microsoft" }, { s: "NASDAQ:TSLA", d: "Tesla" }] },
  ],
};

export default function TradePage() {
  return (
    <AppShell>
      <main className="w-full space-y-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-muted">Market workspace</p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight">Live market view</h1>
            <p className="mt-2 max-w-2xl text-sm text-muted">Research crypto, forex, equities and indices with live third-party market charts.</p>
          </div>
          <Link href="/dashboard" className="w-fit rounded-xl border border-card-border bg-card px-4 py-2.5 text-sm font-semibold hover:border-accent/40">Back to overview</Link>
        </section>

        <div className="flex gap-3 rounded-2xl border border-amber-500/20 bg-amber-500/10 p-4 text-sm text-amber-700 dark:text-amber-300">
          <svg className="mt-0.5 shrink-0" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10" /><path d="M12 8v4m0 4h.01" /></svg>
          <p><span className="font-semibold">Research mode.</span> Market data is provided by TradingView. Live order execution is not enabled on Trustpoint yet.</p>
        </div>

        <section className="overflow-hidden rounded-2xl border border-card-border bg-[#0b0e11] shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-4 text-white">
            <div><h2 className="font-semibold">Advanced chart</h2><p className="mt-0.5 text-xs text-slate-400">Search or change the symbol directly inside the chart</p></div>
            <span className="flex items-center gap-2 text-xs text-slate-400"><span className="h-2 w-2 rounded-full bg-success" /> Live widget</span>
          </div>
          <div className="h-[640px] min-h-[500px]"><TradingViewWidget title="Advanced market chart" script="advanced-chart" config={chartConfig} /></div>
        </section>

        <section className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
          <div className="overflow-hidden rounded-2xl border border-card-border bg-[#0b0e11]">
            <div className="border-b border-white/10 px-5 py-4 text-white"><h2 className="font-semibold">Watchlists</h2><p className="mt-0.5 text-xs text-slate-400">Switch between market groups</p></div>
            <div className="h-[470px]"><TradingViewWidget title="Market watchlists" script="market-overview" config={overviewConfig} /></div>
          </div>
          <aside className="space-y-4">
            <div className="rounded-2xl border border-card-border bg-card p-5">
              <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted">Your account</p>
              <h2 className="mt-2 text-lg font-semibold">Ready to fund?</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">Choose an enabled payment method and submit a verifiable transaction reference for review.</p>
              <Link href="/deposit" className="mt-5 block rounded-xl bg-accent px-4 py-3 text-center text-sm font-semibold text-white hover:bg-accent-hover">View deposit methods</Link>
            </div>
            <div className="rounded-2xl border border-card-border bg-card p-5">
              <h2 className="font-semibold">Data notice</h2>
              <p className="mt-2 text-xs leading-relaxed text-muted">Quotes may be delayed depending on the exchange and TradingView data plan. Charts are for informational use and are not investment advice.</p>
            </div>
          </aside>
        </section>
      </main>
    </AppShell>
  );
}
