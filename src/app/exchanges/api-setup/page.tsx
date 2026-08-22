"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";

type Provider = "bybit" | "binance" | "okx" | "kraken";

type ProviderInfo = {
  id: Provider;
  name: string;
  where: string;
  steps: string[];
  permissions: string[];
  copyBack: string[];
  warning: string;
};

const providers: ProviderInfo[] = [
  {
    id: "bybit",
    name: "Bybit",
    where: "Open Bybit yourself → Profile / Account → API → API Management.",
    steps: [
      "Tap Create New Key / Create API Key.",
      "Choose a system-generated API key if Bybit asks for the key type.",
      "Name the key TrustPoint so you can recognise it later.",
      "Choose Read-Write, not Read-Only.",
      "Enable Spot trading or Contract/Derivatives order permission so TrustPoint can trade the connected Bybit balance.",
      "If you also want to move money from Bybit into a TrustPoint deposit wallet, enable Withdraw too.",
      "Do not enable account-transfer or subaccount-transfer permissions.",
      "Complete Bybit security verification and create the key.",
    ],
    permissions: [
      "Required for trading: account reading",
      "Required for trading: Spot OR Contract/Derivatives trading",
      "Required for Transfer to TrustPoint: Withdraw",
      "Keep account/subaccount transfer permissions OFF",
    ],
    copyBack: ["API Key", "API Secret"],
    warning: "Withdrawal permission does NOT enable trading. Trading permission is what lets TrustPoint place trades on the connected Bybit account. Enable Withdraw only when you also want the Transfer to TrustPoint feature.",
  },
  {
    id: "binance",
    name: "Binance",
    where: "Open Binance yourself → Profile / Account → API Management. If you cannot find it, search Settings for “API Management”.",
    steps: [
      "Choose Create API.",
      "Choose System Generated if Binance asks which API-key type to use.",
      "Give it a label such as TrustPoint.",
      "Complete email / authenticator / security verification.",
      "Open the key restrictions after it is created.",
      "Leave Enable Reading ON.",
      "Enable Spot & Margin Trading, Futures, or Options trading — at least one trading permission must be on so TrustPoint can trade the connected Binance balance.",
      "If you also want to move money from Binance into a TrustPoint deposit wallet, enable Withdrawals too.",
      "Keep Internal Transfer and Universal Transfer permissions OFF.",
      "Save the restrictions.",
    ],
    permissions: [
      "Required for trading: Enable Reading",
      "Required for trading: Spot & Margin, Futures, OR Options trading",
      "Required for Transfer to TrustPoint: Withdrawals",
      "Keep Internal Transfer and Universal Transfer OFF",
    ],
    copyBack: ["API Key", "Secret Key"],
    warning: "Withdrawal permission does NOT enable trading. Trading permission is what lets TrustPoint place trades on the connected Binance account. Enable Withdrawals only when you also want the Transfer to TrustPoint feature. Binance may show the secret only once, so save it before leaving the page.",
  },
  {
    id: "okx",
    name: "OKX",
    where: "Open OKX yourself → Profile → API / My API → Create V5 API Key.",
    steps: [
      "Create a new API key and name it TrustPoint.",
      "Create an API passphrase and save it — TrustPoint needs the same passphrase.",
      "Enable Read permission.",
      "Enable Trade permission so TrustPoint can trade the connected OKX balance.",
      "Leave Withdraw permission OFF for now because Transfer to TrustPoint is not yet enabled for OKX.",
      "Complete OKX verification and create the key.",
    ],
    permissions: [
      "Required for trading: Read",
      "Required for trading: Trade",
      "Transfer to TrustPoint: not enabled for OKX yet",
    ],
    copyBack: ["API Key", "Secret Key", "API Passphrase"],
    warning: "OKX trading works with Read + Trade. Withdrawal is a separate permission and is not required for trading. TrustPoint currently rejects OKX keys with Withdraw enabled because the OKX transfer flow is not wired yet.",
  },
  {
    id: "kraken",
    name: "Kraken",
    where: "Open Kraken Pro yourself → Settings → API → Create API Key.",
    steps: [
      "Create a new key and name it TrustPoint.",
      "Enable Query Funds.",
      "Enable the permissions needed to query orders/trades.",
      "Enable Create/Modify Orders and Cancel/Close Orders so TrustPoint can trade the connected Kraken balance.",
      "Leave deposit, withdrawal, earn and withdrawal-address permissions OFF for now because Transfer to TrustPoint is not yet enabled for Kraken.",
      "Create the key and save the private/secret key immediately.",
    ],
    permissions: [
      "Required for trading: Query Funds",
      "Required for trading: order/trading permission",
      "Transfer to TrustPoint: not enabled for Kraken yet",
    ],
    copyBack: ["API Key", "Private / Secret Key"],
    warning: "Kraken trading does not require withdrawal permission. TrustPoint currently rejects Kraken funding/withdrawal permissions because the Kraken Transfer to TrustPoint flow is not wired yet.",
  },
];

export default function ApiSetupPage() {
  const [active, setActive] = useState<Provider | null>(null);

  useEffect(() => {
    const value = window.location.hash.replace("#", "") as Provider;
    if (providers.some((item) => item.id === value)) {
      setActive(value);
      window.setTimeout(() => document.getElementById(value)?.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
    }
  }, []);

  return (
    <AppShell>
      <main className="min-h-[calc(100vh-3.5rem)] bg-[#050914] px-4 py-8 text-slate-100 sm:px-6 lg:px-8 lg:py-12">
        <div className="mx-auto max-w-5xl">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <div className="inline-flex rounded-full border border-blue-400/15 bg-blue-400/8 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[.18em] text-blue-200">Exchange API Setup</div>
              <h1 className="mt-5 text-3xl font-semibold tracking-[-.035em] text-white sm:text-4xl">Create the key, then connect it to TrustPoint.</h1>
              <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-400 sm:text-base">Trading and withdrawals are separate permissions. Enable the trading permission so TrustPoint can trade the connected exchange balance. Enable withdrawal only when you also want to transfer funds from that exchange into a TrustPoint deposit wallet.</p>
            </div>
            <Link href="/exchanges" className="rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-semibold text-slate-200">Back to Exchange Accounts</Link>
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-emerald-400/12 bg-emerald-400/[.045] p-4 text-sm leading-6 text-slate-300">
              <strong className="text-emerald-200">To trade on TrustPoint:</strong> enable account reading + trading/order permission.
            </div>
            <div className="rounded-2xl border border-blue-400/12 bg-blue-400/[.045] p-4 text-sm leading-6 text-slate-300">
              <strong className="text-blue-200">To fund TrustPoint from the exchange:</strong> also enable withdrawal, then turn on Transfer to TrustPoint when connecting the key.
            </div>
          </div>

          <div className="mt-3 rounded-2xl border border-amber-300/12 bg-amber-300/[.045] p-4 text-sm leading-6 text-slate-400">
            <strong className="text-amber-200">Keep your secret private.</strong> Never send an API secret/private key in chat or screenshots. Paste it only into the TrustPoint connection form.
          </div>

          <section className="mt-8 grid gap-5">
            {providers.map((provider) => (
              <article id={provider.id} key={provider.id} className={`scroll-mt-24 rounded-[1.6rem] border p-5 sm:p-6 transition ${active === provider.id ? "border-blue-400/50 bg-blue-400/8 shadow-[0_0_0_1px_rgba(96,165,250,.12)]" : "border-white/8 bg-[#0a1220]"}`}>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-2xl font-semibold text-white">{provider.name}</h2>
                  <span className="rounded-full border border-blue-400/15 bg-blue-400/7 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[.12em] text-blue-200">Step-by-step</span>
                </div>

                <p className="mt-3 rounded-xl border border-white/7 bg-black/20 p-3 text-sm leading-6 text-slate-300">{provider.where}</p>

                <div className="mt-5">
                  <p className="text-[11px] font-semibold uppercase tracking-[.14em] text-slate-500">What to do</p>
                  <ol className="mt-3 space-y-3">
                    {provider.steps.map((step, index) => (
                      <li key={step} className="flex gap-3 text-sm leading-6 text-slate-300">
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-500/15 text-xs font-bold text-blue-300">{index + 1}</span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>

                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-emerald-400/10 bg-emerald-400/[.035] p-4">
                    <p className="text-[11px] font-semibold uppercase tracking-[.14em] text-emerald-300">Permissions TrustPoint expects</p>
                    <div className="mt-2 space-y-1.5">
                      {provider.permissions.map((permission) => <p key={permission} className="text-xs leading-5 text-slate-300">✓ {permission}</p>)}
                    </div>
                  </div>
                  <div className="rounded-xl border border-white/7 bg-black/20 p-4">
                    <p className="text-[11px] font-semibold uppercase tracking-[.14em] text-slate-500">Bring these back to TrustPoint</p>
                    <div className="mt-2 space-y-1.5">
                      {provider.copyBack.map((item) => <p key={item} className="text-xs leading-5 text-slate-300">• {item}</p>)}
                    </div>
                  </div>
                </div>

                <p className="mt-4 rounded-xl border border-amber-300/10 bg-amber-300/[.035] p-3 text-xs leading-5 text-amber-100/80">{provider.warning}</p>

                <Link href="/exchanges" className="mt-4 inline-flex rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-500">I created the key — return to TrustPoint</Link>
              </article>
            ))}
          </section>
        </div>
      </main>
    </AppShell>
  );
}
