"use client";

import { useEffect, useMemo, useState } from "react";

const cryptoUnits = {
  BTC: 1,
  mBTC: 0.001,
  "μBTC": 0.000001,
  sats: 0.00000001,
} as const;

type Fiat = "USD" | "GBP" | "EUR";
type CryptoUnit = keyof typeof cryptoUnits;

export function BitcoinConverter() {
  const [amount, setAmount] = useState("");
  const [unit, setUnit] = useState<CryptoUnit>("BTC");
  const [fiat, setFiat] = useState<Fiat>("USD");
  const [rates, setRates] = useState<Record<Fiat, number> | null>(null);

  useEffect(() => {
    fetch("/api/market/btc-rate", { cache: "no-store" })
      .then((response) => response.ok ? response.json() : Promise.reject())
      .then((data) => setRates(data.rates))
      .catch(() => setRates(null));
  }, []);

  const converted = useMemo(() => {
    const input = Number(amount);
    if (!rates || !Number.isFinite(input) || input <= 0) return "0.00";
    return (input * cryptoUnits[unit] * rates[fiat]).toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  }, [amount, fiat, rates, unit]);

  return (
    <div className="rounded-3xl border border-white/10 bg-[#111827] p-5 shadow-2xl sm:p-7">
      <div className="grid overflow-hidden rounded-xl border border-white/10 bg-white">
        <div className="grid grid-cols-[1fr_120px]">
          <input aria-label="Bitcoin amount" inputMode="decimal" value={amount} onChange={(event) => setAmount(event.target.value)} placeholder="Enter amount" className="min-w-0 px-5 py-5 text-lg text-slate-950 outline-none" />
          <select aria-label="Bitcoin unit" value={unit} onChange={(event) => setUnit(event.target.value as CryptoUnit)} className="border-l border-slate-200 bg-white px-4 text-slate-950 outline-none">
            {Object.keys(cryptoUnits).map((option) => <option key={option}>{option}</option>)}
          </select>
        </div>
        <div className="grid grid-cols-[1fr_120px] border-t border-slate-200">
          <output aria-label="Converted amount" className="px-5 py-5 text-lg text-slate-950">{converted}</output>
          <select aria-label="Fiat currency" value={fiat} onChange={(event) => setFiat(event.target.value as Fiat)} className="border-l border-slate-200 bg-white px-4 text-slate-950 outline-none">
            <option>USD</option><option>GBP</option><option>EUR</option>
          </select>
        </div>
      </div>
      <a href="https://paybis.com/" className="mt-4 block rounded-xl bg-accent px-5 py-4 text-center font-semibold text-white transition hover:bg-accent-hover">Continue to Paybis</a>
      <p className="mt-3 text-xs leading-5 text-slate-400">Indicative market conversion only. Paybis applies its own live rate, availability, verification and fees.</p>
    </div>
  );
}
