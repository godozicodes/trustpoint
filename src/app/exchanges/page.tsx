"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AppShell } from "@/components/AppShell";

type Provider = "bybit" | "binance" | "okx" | "kraken";
type Asset = { symbol: string; amount: number; equity: number; usdValue: number; unrealizedPnl?: number };
type Account = {
  provider: Provider;
  connected: boolean;
  apiKeyHint?: string;
  totalUsd?: number;
  availableUsd?: number;
  unrealizedPnl?: number;
  copyTradingUsd?: number;
  assets?: Asset[];
  valuation?: "full" | "estimated" | "partial";
  syncError?: string;
};

type Connection = {
  provider: Provider;
  connected: boolean;
  apiKeyHint?: string;
  connectedAt?: string;
  lastSyncedAt?: string;
  tradeEnabled?: boolean;
  withdrawalsEnabled?: boolean;
};

const providers: Array<{ id: Provider; name: string; short: string; note: string; apiUrl: string; passphrase?: boolean }> = [
  { id: "bybit", name: "Bybit", short: "BY", note: "Unified + Copy Trading Classic equity", apiUrl: "https://www.bybit.com/app/user/api-management" },
  { id: "binance", name: "Binance", short: "BN", note: "Spot account balances with USD estimate", apiUrl: "https://www.binance.com/en/my/settings/api-management" },
  { id: "okx", name: "OKX", short: "OK", note: "Trading account equity and assets", apiUrl: "https://www.okx.com/account/my-api", passphrase: true },
  { id: "kraken", name: "Kraken", short: "KR", note: "Real asset balances; USD valuation may be partial", apiUrl: "https://www.kraken.com/u/security/api" },
];

const money = (value = 0) => `$${value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export default function ExchangesPage() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [connections, setConnections] = useState<Connection[]>([]);
  const [selected, setSelected] = useState<Provider | null>(null);
  const [apiKey, setApiKey] = useState("");
  const [apiSecret, setApiSecret] = useState("");
  const [passphrase, setPassphrase] = useState("");
  const [allowTransfers, setAllowTransfers] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [aRes, cRes] = await Promise.all([
        fetch("/api/exchanges/accounts", { cache: "no-store" }),
        fetch("/api/exchanges/connection", { cache: "no-store" }),
      ]);
      const a = await aRes.json();
      const c = await cRes.json();
      if (!aRes.ok) throw new Error(a.error || "Could not sync exchange accounts");
      if (!cRes.ok) throw new Error(c.error || "Could not load exchange connections");
      setAccounts(a.accounts || []);
      setConnections(c.connections || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load exchange accounts");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const totalConnectedUsd = useMemo(() => accounts.filter((a) => a.connected && !a.syncError).reduce((sum, a) => sum + (a.totalUsd || 0), 0), [accounts]);
  const connectedCount = connections.filter((x) => x.connected).length;
  const selectedProvider = providers.find((p) => p.id === selected);

  const openConnection = (provider: Provider) => {
    const current = connections.find((item) => item.provider === provider);
    setAllowTransfers(Boolean(current?.withdrawalsEnabled && ["bybit", "binance"].includes(provider)));
    setApiKey("");
    setApiSecret("");
    setPassphrase("");
    setSelected(provider);
  };

  const connect = async (event: FormEvent) => {
    event.preventDefault();
    if (!selected) return;
    setSaving(true);
    setError("");
    setMessage("");
    try {
      const response = await fetch("/api/exchanges/connection", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          provider: selected,
          apiKey,
          apiSecret,
          passphrase,
          allowTrustPointTransfers: allowTransfers,
        }),
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || "Could not connect exchange");
      const name = providers.find((p) => p.id === selected)?.name || "Exchange";
      setApiKey("");
      setApiSecret("");
      setPassphrase("");
      setAllowTransfers(false);
      setSelected(null);
      setMessage(body.withdrawalsEnabled ? `${name} connected for trading + Transfer to TrustPoint.` : `${name} connected with trading permission.`);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not connect exchange");
    } finally {
      setSaving(false);
    }
  };

  const disconnect = async (provider: Provider) => {
    if (!window.confirm(`Disconnect ${providers.find((p) => p.id === provider)?.name}? No funds will be moved.`)) return;
    setError("");
    setMessage("");
    const response = await fetch(`/api/exchanges/connection?provider=${provider}`, { method: "DELETE" });
    const body = await response.json();
    if (!response.ok) {
      setError(body.error || "Could not disconnect exchange");
      return;
    }
    setMessage("Exchange disconnected.");
    await load();
  };

  return (
    <AppShell>
      <main className="min-h-[calc(100vh-3.5rem)] bg-[#050914] px-4 py-7 text-slate-100 sm:px-6 lg:px-8 lg:py-10">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-blue-300/15 bg-blue-400/8 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[.18em] text-blue-200"><span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> Exchange Connections</div>
              <h1 className="mt-5 text-3xl font-semibold tracking-[-.035em] text-white sm:text-4xl">Bring your real trading accounts into TrustPoint.</h1>
              <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-400 sm:text-base">Connect supported exchanges with account-reading + trading permission. For Bybit and Binance, you can optionally enable user-initiated transfers directly into TrustPoint&apos;s configured deposit wallets.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link href="/exchanges/transfer" className="rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-400">Transfer to TrustPoint</Link>
              <button onClick={() => load()} disabled={loading} className="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:opacity-60">{loading ? "Syncing…" : "Sync all"}</button>
            </div>
          </div>

          {error && <div className="mt-6 rounded-2xl border border-red-400/15 bg-red-400/8 px-4 py-3 text-sm text-red-200">{error}</div>}
          {message && <div className="mt-6 rounded-2xl border border-emerald-400/15 bg-emerald-400/8 px-4 py-3 text-sm text-emerald-200">{message}</div>}

          <section className="mt-8 grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-blue-400/20 bg-gradient-to-br from-blue-500/14 via-[#0a1220] to-[#0a1220] p-5"><p className="text-xs text-slate-500">Connected exchange value</p><p className="mt-2 font-mono text-2xl font-semibold text-white">{money(totalConnectedUsd)}</p><p className="mt-2 text-[11px] text-slate-600">Reported/estimated USD value across synced accounts</p></div>
            <div className="rounded-2xl border border-white/8 bg-[#0a1220] p-5"><p className="text-xs text-slate-500">Connected exchanges</p><p className="mt-2 text-2xl font-semibold text-white">{connectedCount} / {providers.length}</p><p className="mt-2 text-[11px] text-slate-600">Each connection is stored separately</p></div>
            <div className="rounded-2xl border border-white/8 bg-[#0a1220] p-5"><p className="text-xs text-slate-500">Connection modes</p><p className="mt-2 text-xl font-semibold text-emerald-300">Trade + optional transfer</p><p className="mt-2 text-[11px] text-slate-600">Transfer permission is opt-in and restricted to TrustPoint deposit destinations</p></div>
          </section>

          <section className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {providers.map((provider) => {
              const account = accounts.find((x) => x.provider === provider.id);
              const connection = connections.find((x) => x.provider === provider.id);
              const connected = Boolean(connection?.connected);
              return (
                <article key={provider.id} className="rounded-[1.6rem] border border-white/8 bg-[#0a1220] p-5 shadow-[0_18px_55px_rgba(0,0,0,.18)]">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-xs font-black tracking-[.08em] text-white">{provider.short}</div>
                    <span className={`rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[.12em] ${connected ? "border-emerald-400/20 bg-emerald-400/8 text-emerald-300" : "border-white/8 bg-white/4 text-slate-500"}`}>{connected ? (connection?.tradeEnabled ? "Trade enabled" : "Legacy key") : "Not connected"}</span>
                  </div>
                  <h2 className="mt-4 text-xl font-semibold text-white">{provider.name}</h2>
                  <p className="mt-1 min-h-10 text-xs leading-5 text-slate-500">{provider.note}</p>
                  {connected ? <>
                    <div className="mt-5 rounded-xl border border-white/7 bg-black/20 p-3">
                      <p className="text-[10px] uppercase tracking-[.12em] text-slate-600">Account value</p>
                      <p className="mt-1 font-mono text-lg font-semibold text-white">{account?.syncError ? "Sync error" : money(account?.totalUsd || 0)}</p>
                      {provider.id === "bybit" && <p className="mt-1 text-[11px] text-blue-300">Copy Trading: {money(account?.copyTradingUsd || 0)}</p>}
                      {["bybit", "binance"].includes(provider.id) && <p className={`mt-2 text-[10px] font-semibold uppercase tracking-[.1em] ${connection?.withdrawalsEnabled ? "text-emerald-300" : "text-slate-600"}`}>{connection?.withdrawalsEnabled ? "TrustPoint transfers enabled" : "TrustPoint transfers off"}</p>}
                      {account?.valuation === "partial" && <p className="mt-1 text-[10px] text-amber-300">USD value is partial; raw assets below are exact.</p>}
                      {account?.syncError && <p className="mt-1 text-[10px] text-red-300">{account.syncError}</p>}
                    </div>
                    {!connection?.tradeEnabled && <p className="mt-3 rounded-xl border border-amber-300/10 bg-amber-300/5 p-2.5 text-[10px] leading-4 text-amber-200">This is an older read-only connection. Replace the key to enable TrustPoint&apos;s trading layer.</p>}
                    <div className="mt-4 flex gap-2"><button onClick={() => openConnection(provider.id)} className="flex-1 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-white/8">Replace key</button><button onClick={() => disconnect(provider.id)} className="rounded-xl border border-red-400/10 px-3 py-2 text-xs font-semibold text-red-300 hover:bg-red-400/5">Disconnect</button></div>
                  </> : <button onClick={() => openConnection(provider.id)} className="mt-5 w-full rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-500">Connect {provider.name}</button>}
                </article>
              );
            })}
          </section>

          <section className="mt-6 grid gap-4 lg:grid-cols-2">
            {accounts.filter((a) => a.connected && !a.syncError).map((account) => {
              const provider = providers.find((p) => p.id === account.provider)!;
              return <div key={account.provider} className="overflow-hidden rounded-[1.6rem] border border-white/8 bg-[#0a1220]"><div className="flex items-center justify-between border-b border-white/7 px-5 py-4"><div><h3 className="font-semibold text-white">{provider.name} assets</h3><p className="mt-1 text-xs text-slate-500">Real balances returned by {provider.name}</p></div><span className="font-mono text-xs text-slate-500">{account.apiKeyHint}</span></div><div className="max-h-72 divide-y divide-white/6 overflow-y-auto">{(account.assets || []).slice(0, 20).map((asset) => <div key={asset.symbol} className="flex items-center justify-between gap-4 px-5 py-3"><div><p className="text-sm font-semibold text-slate-200">{asset.symbol}</p><p className="mt-0.5 font-mono text-[11px] text-slate-600">{asset.amount.toLocaleString(undefined, { maximumFractionDigits: 8 })}</p></div><p className="font-mono text-sm text-slate-300">{asset.usdValue > 0 ? money(asset.usdValue) : "—"}</p></div>)}{(account.assets || []).length === 0 && <div className="px-5 py-10 text-center text-sm text-slate-600">No funded assets returned.</div>}</div></div>;
            })}
          </section>

          <div className="mt-7 rounded-2xl border border-amber-300/12 bg-amber-300/[.045] p-5 text-sm leading-6 text-slate-400"><strong className="text-amber-200">Transfer permission is separate from admin access.</strong> Even when enabled, the transfer endpoint only accepts the logged-in user and a destination wallet already configured as an enabled TrustPoint deposit method.</div>

          <div className="mt-5 flex flex-wrap gap-3"><Link href="/exchanges/transfer" className="rounded-xl bg-emerald-400 px-4 py-2.5 text-sm font-semibold text-slate-950">Transfer to TrustPoint</Link><Link href="/copy-trading" className="rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-slate-950">Open Copy Trading</Link><Link href="/dashboard" className="rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-semibold text-slate-200">Back to dashboard</Link></div>
        </div>

        {selected && selectedProvider && (
          <div className="fixed inset-0 z-[110] flex items-end justify-center bg-black/75 p-3 backdrop-blur-sm sm:items-center" onMouseDown={(e) => e.currentTarget === e.target && setSelected(null)}>
            <form onSubmit={connect} className="w-full max-w-lg rounded-[1.75rem] border border-white/10 bg-[#09111d] p-5 shadow-[0_35px_120px_rgba(0,0,0,.65)] sm:p-6">
              <div className="flex items-start justify-between"><div><p className="text-xs uppercase tracking-[.18em] text-blue-300">Connect exchange</p><h3 className="mt-2 text-2xl font-semibold text-white">{selectedProvider.name}</h3></div><button type="button" onClick={() => setSelected(null)} className="h-9 w-9 rounded-full border border-white/8 bg-white/5 text-xl text-slate-400">×</button></div>
              <p className="mt-4 text-sm leading-6 text-slate-500">Create a fresh API key with <strong className="text-slate-200">account-reading + trading permissions</strong>. Transfer permission is optional and only supported for Bybit/Binance right now.</p>
              <div className="mt-5 space-y-4">
                <div><label className="mb-1.5 block text-xs text-slate-400">API key</label><input required value={apiKey} onChange={(e) => setApiKey(e.target.value)} autoComplete="off" className="w-full rounded-xl border border-white/10 bg-black/25 px-4 py-3 text-sm outline-none focus:border-blue-400/60" /></div>
                <div><label className="mb-1.5 block text-xs text-slate-400">API secret / private key</label><input required type="password" value={apiSecret} onChange={(e) => setApiSecret(e.target.value)} autoComplete="new-password" className="w-full rounded-xl border border-white/10 bg-black/25 px-4 py-3 text-sm outline-none focus:border-blue-400/60" /></div>
                {selectedProvider.passphrase && <div><label className="mb-1.5 block text-xs text-slate-400">API passphrase</label><input required type="password" value={passphrase} onChange={(e) => setPassphrase(e.target.value)} autoComplete="new-password" className="w-full rounded-xl border border-white/10 bg-black/25 px-4 py-3 text-sm outline-none focus:border-blue-400/60" /></div>}
                {["bybit", "binance"].includes(selectedProvider.id) && (
                  <label className="flex cursor-pointer gap-3 rounded-2xl border border-emerald-400/15 bg-emerald-400/5 p-4">
                    <input type="checkbox" checked={allowTransfers} onChange={(event) => setAllowTransfers(event.target.checked)} className="mt-1 h-4 w-4" />
                    <span><span className="block text-sm font-semibold text-emerald-200">Enable Transfer to TrustPoint</span><span className="mt-1 block text-xs leading-5 text-slate-500">Requires the exchange&apos;s withdrawal permission. TrustPoint will only use it when you initiate a transfer to an enabled TrustPoint deposit wallet; arbitrary destinations are rejected by the server.</span></span>
                  </label>
                )}
              </div>
              <a href={selectedProvider.apiUrl} target="_blank" rel="noreferrer" className="mt-4 inline-flex text-xs font-semibold text-blue-300 hover:underline">Open {selectedProvider.name} API Management ↗</a>
              <button disabled={saving} className="mt-5 w-full rounded-xl bg-gradient-to-r from-blue-600 to-indigo-500 px-4 py-3.5 text-sm font-semibold text-white disabled:opacity-50">{saving ? "Verifying permissions…" : `Connect ${selectedProvider.name}`}</button>
              <p className="mt-3 text-center text-[11px] text-slate-600">Credentials are encrypted before storage and are never returned to the browser.</p>
            </form>
          </div>
        )}
      </main>
    </AppShell>
  );
}
