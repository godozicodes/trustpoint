import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { WalletConnectCard } from "@/components/WalletConnectCard";

export default function WalletPage() {
  return (
    <AppShell>
      <main className="min-h-[calc(100vh-3.5rem)] bg-[#050914] px-4 py-7 text-slate-100 sm:px-6 lg:px-8 lg:py-10">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-blue-300/15 bg-blue-400/8 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[.18em] text-blue-200"><span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> Wallet Connections</div>
              <h1 className="mt-5 text-3xl font-semibold tracking-[-.035em] text-white sm:text-4xl">Connect a wallet without exchange API stress.</h1>
              <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-400 sm:text-base">Use a normal crypto wallet to fund TrustPoint. No exchange API key is required for this route.</p>
            </div>
            <Link href="/deposit" className="rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-semibold text-slate-200 hover:bg-white/8">Open Deposit</Link>
          </div>

          <div className="mt-8">
            <WalletConnectCard />
          </div>

          <section className="mt-6 rounded-[1.6rem] border border-white/8 bg-[#0a1220] p-5 sm:p-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <div className="inline-flex rounded-full border border-white/8 bg-white/5 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[.14em] text-slate-500">Advanced</div>
                <h2 className="mt-3 text-xl font-semibold text-white">Connect an exchange account</h2>
                <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">Only use this if you specifically want TrustPoint to read or trade inside a Bybit, Binance, OKX or Kraken account. This method uses exchange API credentials.</p>
              </div>
              <Link href="/exchanges" className="shrink-0 rounded-xl border border-blue-400/20 bg-blue-500/10 px-4 py-2.5 text-sm font-semibold text-blue-200 hover:bg-blue-500/15">Advanced exchange API →</Link>
            </div>
          </section>
        </div>
      </main>
    </AppShell>
  );
}
