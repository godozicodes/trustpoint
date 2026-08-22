"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";

type Provider = "bybit" | "binance" | "okx" | "kraken";

type ProviderInfo = {
  id: Provider;
  name: string;
  url: string;
  permissions: string[];
  note: string;
};

const providers: ProviderInfo[] = [
  {
    id: "bybit",
    name: "Bybit",
    url: "https://www.bybit.com/app/user/api-management",
    permissions: ["Read account data", "Enable Spot/Contract trading", "Only enable withdrawal if you want Transfer to TrustPoint"],
    note: "Bybit may ask you to sign in again before showing API Management.",
  },
  {
    id: "binance",
    name: "Binance",
    url: "https://www.binance.com/en/my/settings/api-management",
    permissions: ["Enable Reading", "Enable the trading permissions you want TrustPoint to use", "Only enable withdrawals if you want Transfer to TrustPoint"],
    note: "Binance can automatically redirect this URL to your regional Binance site.",
  },
  {
    id: "okx",
    name: "OKX",
    url: "https://www.okx.com/account/my-api",
    permissions: ["Read", "Trade", "Do not enable Withdraw for TrustPoint"],
    note: "OKX normally sends you to login first and then forwards you to API Management.",
  },
  {
    id: "kraken",
    name: "Kraken",
    url: "https://pro.kraken.com/app/settings/api",
    permissions: ["Query Funds", "Query Open/Closed Orders & Trades", "Create/Modify and Cancel Orders", "Do not enable Withdraw Funds"],
    note: "Kraken API keys are managed in Kraken Pro under Settings → API.",
  },
];

export default function ApiSetupPage() {
  const [copied, setCopied] = useState<Provider | null>(null);
  const [active, setActive] = useState<Provider | null>(null);

  useEffect(() => {
    const value = window.location.hash.replace("#", "") as Provider;
    if (providers.some((item) => item.id === value)) {
      setActive(value);
      window.setTimeout(() => document.getElementById(value)?.scrollIntoView({ behavior: "smooth", block: "center" }), 80);
    }
  }, []);

  function openOfficial(url: string) {
    const next = window.open(url, "_blank", "noopener,noreferrer");
    if (!next) window.location.assign(url);
  }

  async function copyLink(provider: Provider, url: string) {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(provider);
      window.setTimeout(() => setCopied(null), 1800);
    } catch {
      window.prompt("Copy this URL:", url);
    }
  }

  return (
    <AppShell>
      <main className="min-h-[calc(100vh-3.5rem)] bg-[#050914] px-4 py-8 text-slate-100 sm:px-6 lg:px-8 lg:py-12">
        <div className="mx-auto max-w-5xl">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <div className="inline-flex rounded-full border border-blue-400/15 bg-blue-400/8 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[.18em] text-blue-200">Exchange API Setup</div>
              <h1 className="mt-5 text-3xl font-semibold tracking-[-.035em] text-white sm:text-4xl">Open API Management without the dead-link headache.</h1>
              <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-400 sm:text-base">Pick your exchange below. If your browser blocks the official page, use <strong className="text-slate-200">Copy link</strong> and paste it into a normal browser tab.</p>
            </div>
            <Link href="/exchanges" className="rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-semibold text-slate-200">Back to Exchange Accounts</Link>
          </div>

          <section className="mt-8 grid gap-4 md:grid-cols-2">
            {providers.map((provider) => (
              <article id={provider.id} key={provider.id} className={`rounded-[1.6rem] border p-5 transition ${active === provider.id ? "border-blue-400/50 bg-blue-400/8 shadow-[0_0_0_1px_rgba(96,165,250,.12)]" : "border-white/8 bg-[#0a1220]"}`}>
                <div className="flex items-center justify-between gap-3">
                  <h2 className="text-xl font-semibold text-white">{provider.name}</h2>
                  <span className="rounded-full border border-emerald-400/15 bg-emerald-400/7 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[.12em] text-emerald-300">Official page</span>
                </div>
                <p className="mt-2 text-xs leading-5 text-slate-500">{provider.note}</p>

                <div className="mt-4 rounded-xl border border-white/7 bg-black/20 p-3">
                  <p className="text-[10px] uppercase tracking-[.12em] text-slate-600">Permissions for TrustPoint</p>
                  <div className="mt-2 space-y-1.5">
                    {provider.permissions.map((permission) => <p key={permission} className="text-xs text-slate-300">• {permission}</p>)}
                  </div>
                </div>

                <div className="mt-4 rounded-xl border border-white/7 bg-black/20 p-3">
                  <p className="break-all font-mono text-[11px] leading-5 text-slate-500">{provider.url}</p>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  <button type="button" onClick={() => openOfficial(provider.url)} className="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-500">Open {provider.name} API Management ↗</button>
                  <button type="button" onClick={() => void copyLink(provider.id, provider.url)} className="rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-semibold text-slate-200">{copied === provider.id ? "Copied ✓" : "Copy link"}</button>
                </div>
              </article>
            ))}
          </section>

          <div className="mt-7 rounded-2xl border border-amber-300/12 bg-amber-300/[.045] p-5 text-sm leading-6 text-slate-400"><strong className="text-amber-200">Important:</strong> API secrets are sensitive. Create the key on the exchange itself, then return to TrustPoint and paste the key/secret into the connection form. Never send the secret in chat or screenshots.</div>
        </div>
      </main>
    </AppShell>
  );
}
