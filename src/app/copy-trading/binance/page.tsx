"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { AppShell } from "@/components/AppShell";

type Account = {
  provider: string;
  connected: boolean;
  totalUsd?: number;
  assets?: Array<{ symbol: string; amount: number; usdValue: number }>;
  valuation?: string;
  syncError?: string;
};

const BINANCE_COPY_URL = "https://www.binance.com/en/copy-trading";
const money = (value = 0) => `$${value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export default function BinanceCopyTradingPage() {
  const [account, setAccount] = useState<Account | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/exchanges/accounts", { cache: "no-store" })
      .then(async (response) => {
        const body = await response.json();
        if (!response.ok) throw new Error(body.error || "Could not load exchange account");
        return body;
      })
      .then((body) => setAccount((body.accounts || []).find((item: Account) => item.provider === "binance") || { provider: "binance", connected: false }))
      .catch(() => setAccount({ provider: "binance", connected: false }))
      .finally(() => setLoading(false));
  }, []);

  const connected = Boolean(account?.connected && !account?.syncError);
  const topAssets = useMemo(() => (account?.assets || []).slice(0, 5), [account?.assets]);

  const openBinance = () => {
    if (!connected) return;
    window.open(BINANCE_COPY_URL, "_blank", "noopener,noreferrer");
  };

  return (
    <AppShell>
      <main className="min-h-[calc(100vh-3.5rem)] bg-[#050914] text-slate-100">
        <section className="relative overflow-hidden border-b border-white/8">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_20%,rgba(245,158,11,.20),transparent_28rem),radial-gradient(circle_at_82%_25%,rgba(37,99,235,.16),transparent_26rem),linear-gradient(135deg,#030712,#0b1018_55%,#07111f)]" />
          <div className="relative mx-auto grid max-w-7xl gap-10 px-5 py-14 sm:px-8 lg:grid-cols-[1.05fr_.95fr] lg:px-10 lg:py-20">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-amber-300/20 bg-amber-300/8 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[.18em] text-amber-200">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-300 shadow-[0_0_14px_rgba(252,211,77,.8)]" />
                Binance Copy Trading
              </div>
              <h1 className="mt-6 max-w-3xl text-4xl font-semibold tracking-[-.04em] text-white sm:text-5xl lg:text-6xl">Use Binance lead traders from TrustPoint.</h1>
              <p className="mt-5 max-w-2xl text-base leading-7 text-slate-400 sm:text-lg">
                Connect Binance with account-reading plus trading permission, browse Binance&apos;s live lead-trader marketplace, choose Spot or Futures copy trading, and keep your connected account value visible here.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                {connected ? (
                  <button onClick={openBinance} className="rounded-xl bg-gradient-to-r from-amber-400 to-yellow-500 px-5 py-3 text-sm font-bold text-slate-950 shadow-[0_15px_38px_rgba(245,158,11,.24)] transition hover:-translate-y-0.5">Browse Binance Lead Traders ↗</button>
                ) : (
                  <Link href="/exchanges" className="rounded-xl bg-gradient-to-r from-amber-400 to-yellow-500 px-5 py-3 text-sm font-bold text-slate-950 shadow-[0_15px_38px_rgba(245,158,11,.24)]">Connect Binance first</Link>
                )}
                <Link href="/copy-trading" className="rounded-xl border border-white/10 bg-white/5 px-5 py-3 text-sm font-semibold text-slate-200 hover:bg-white/8">Bybit Copy Trading</Link>
              </div>
            </div>

            <div className="rounded-[2rem] border border-white/10 bg-white/[.045] p-5 shadow-[0_35px_100px_rgba(0,0,0,.45)] backdrop-blur-xl sm:p-6">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs uppercase tracking-[.16em] text-slate-500">Connected Binance account</p>
                  <p className="mt-2 text-3xl font-semibold text-white">{loading ? "…" : connected ? money(account?.totalUsd) : "Not connected"}</p>
                  <p className="mt-2 text-xs text-slate-500">{connected ? `${account?.valuation || "estimated"} portfolio valuation` : "Connect Binance with account-reading and trading permissions in Exchange Accounts."}</p>
                </div>
                <div className={`flex h-12 w-12 items-center justify-center rounded-2xl border text-sm font-black ${connected ? "border-amber-300/20 bg-amber-300/10 text-amber-300" : "border-white/10 bg-white/5 text-slate-500"}`}>BN</div>
              </div>

              {account?.syncError && <div className="mt-5 rounded-xl border border-red-400/15 bg-red-400/8 p-3 text-xs leading-5 text-red-200">{account.syncError}</div>}

              <div className="mt-6 grid grid-cols-2 gap-3">
                <div className="rounded-2xl border border-white/7 bg-black/20 p-4"><p className="text-[10px] uppercase tracking-[.12em] text-slate-600">Copy markets</p><p className="mt-2 text-lg font-semibold text-white">Spot + Futures</p></div>
                <div className="rounded-2xl border border-white/7 bg-black/20 p-4"><p className="text-[10px] uppercase tracking-[.12em] text-slate-600">Connection policy</p><p className="mt-2 text-lg font-semibold text-emerald-300">Trade enabled</p><p className="mt-1 text-[10px] text-slate-600">Withdrawals blocked</p></div>
              </div>

              {connected && (
                <div className="mt-5 rounded-2xl border border-white/7 bg-black/15 p-4">
                  <p className="text-xs font-medium text-slate-300">Largest connected assets</p>
                  <div className="mt-3 space-y-2">
                    {topAssets.map((asset) => (
                      <div key={asset.symbol} className="flex items-center justify-between text-xs"><span className="font-medium text-slate-400">{asset.symbol}</span><span className="font-mono text-slate-300">{money(asset.usdValue)}</span></div>
                    ))}
                    {topAssets.length === 0 && <p className="text-xs text-slate-600">No funded Spot assets reported.</p>}
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:px-10">
          <div className="grid gap-4 md:grid-cols-3">
            {[
              ["01", "Connect Binance", "Use Exchange Accounts to add a Binance API key with reading plus Spot/Futures trading permission. Withdrawals and transfer permissions must stay disabled."],
              ["02", "Choose a Lead Trader", "TrustPoint opens Binance's official Copy Trading marketplace, where Binance shows real lead-trader performance and risk data."],
              ["03", "Allocate on Binance", "Choose Spot or Futures, set the copy amount and risk settings, and let Binance perform the actual automatic copying."],
            ].map(([number, title, text]) => (
              <article key={number} className="rounded-2xl border border-white/8 bg-[#0a1220] p-5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-amber-300/15 bg-amber-300/8 text-xs font-bold text-amber-200">{number}</div>
                <h2 className="mt-5 text-lg font-semibold text-white">{title}</h2>
                <p className="mt-2 text-sm leading-6 text-slate-500">{text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-5 pb-14 sm:px-8 lg:px-10">
          <div className="rounded-[2rem] border border-amber-300/10 bg-[radial-gradient(circle_at_90%_15%,rgba(245,158,11,.09),transparent_18rem),#09111d] p-6 sm:p-8">
            <div className="grid gap-6 lg:grid-cols-[1fr_.85fr]">
              <div>
                <p className="text-xs uppercase tracking-[.18em] text-amber-300">Important balance note</p>
                <h2 className="mt-2 text-2xl font-semibold text-white">Binance Copy Trading has its own allocation.</h2>
                <p className="mt-3 text-sm leading-6 text-slate-400">The connected portfolio value shown by TrustPoint comes from the Binance account data available through the API. Binance can move funds into a separate Copy Trading allocation, so TrustPoint will not label normal Spot value as “copy-trading balance” unless Binance exposes that exact balance through a supported API.</p>
              </div>
              <div className="rounded-2xl border border-white/8 bg-black/20 p-5">
                <p className="text-sm font-semibold text-white">Security boundary</p>
                <p className="mt-2 text-sm leading-6 text-slate-500">TrustPoint accepts trading permission for its trading layer, but rejects withdrawal and external-transfer permissions. Binance&apos;s official Copy Trading system still performs the actual lead-trader copying on Binance.</p>
                <Link href="/exchanges" className="mt-5 inline-flex text-sm font-semibold text-amber-300 hover:text-amber-200">Manage exchange connections →</Link>
              </div>
            </div>
          </div>
        </section>
      </main>
    </AppShell>
  );
}
