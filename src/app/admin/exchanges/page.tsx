"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";

type Provider = "bybit" | "binance" | "okx" | "kraken";
type ExchangeAccount = {
  user: {
    id: string;
    fullName: string;
    email: string;
    username: string | null;
    balance: number;
    isActive: boolean;
  };
  provider: Provider;
  apiKeyHint: string;
  connectedAt?: string;
  lastSyncedAt?: string;
  totalUsd?: number;
  availableUsd?: number;
  copyTradingUsd?: number;
  unrealizedPnl?: number;
  valuation: "full" | "estimated" | "partial" | "unavailable";
  syncError?: string;
};

const names: Record<Provider, string> = {
  bybit: "Bybit",
  binance: "Binance",
  okx: "OKX",
  kraken: "Kraken",
};

const money = (value = 0) =>
  `$${value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export default function AdminExchangesPage() {
  const [accounts, setAccounts] = useState<ExchangeAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [query, setQuery] = useState("");
  const [provider, setProvider] = useState<"all" | Provider>("all");
  const [assisting, setAssisting] = useState("");

  const load = useCallback(async (manual = false) => {
    manual ? setRefreshing(true) : setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/admin/exchanges", { cache: "no-store" });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || "Could not load exchange accounts");
      setAccounts(body.accounts || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load exchange accounts");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return accounts.filter((account) => {
      if (provider !== "all" && account.provider !== provider) return false;
      if (!needle) return true;
      return [account.user.fullName, account.user.email, account.user.username || "", names[account.provider]]
        .some((value) => value.toLowerCase().includes(needle));
    });
  }, [accounts, provider, query]);

  const totals = useMemo(() => {
    const connected = accounts.filter((account) => !account.syncError && account.totalUsd !== undefined);
    return {
      accounts: accounts.length,
      users: new Set(accounts.map((account) => account.user.id)).size,
      external: connected.reduce((sum, account) => sum + (account.totalUsd || 0), 0),
      copy: connected.reduce((sum, account) => sum + (account.copyTradingUsd || 0), 0),
    };
  }, [accounts]);

  const openAssistance = async (account: ExchangeAccount) => {
    const id = `${account.user.id}:${account.provider}`;
    setAssisting(id);
    setError("");
    setMessage("");
    try {
      const response = await fetch("/api/admin/exchanges", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: account.user.id, provider: account.provider }),
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || "Could not open withdrawal assistance");
      setMessage(`Withdrawal assistance opened for ${account.user.fullName} on ${names[account.provider]}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not open withdrawal assistance");
    } finally {
      setAssisting("");
    }
  };

  return (
    <AdminShell>
      <div className="flex flex-col gap-5">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <h1 className="text-xl font-semibold">Exchange Accounts</h1>
            <p className="mt-1 max-w-3xl text-sm text-slate-500">
              Admin can inspect balances and connection health. Connected user keys may have trading permission, but API secrets are never returned to this page and external withdrawals remain disabled.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/admin/withdrawals" className="rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-300 hover:bg-slate-800">
              TrustPoint withdrawals
            </Link>
            <button onClick={() => load(true)} disabled={refreshing} className="rounded-lg bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-500 disabled:opacity-60">
              {refreshing ? "Syncing…" : "Sync balances"}
            </button>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {[
            ["Connected accounts", String(totals.accounts), `${totals.users} users`],
            ["Visible external value", money(totals.external), "Provider-reported / estimated"],
            ["Bybit copy equity", money(totals.copy), "Copy Trading Classic only"],
            ["Connection policy", "Trade enabled", "Withdrawals / external transfers blocked"],
          ].map(([label, value, note]) => (
            <div key={label} className="rounded-xl border border-slate-800 bg-[#111827] p-4">
              <p className="text-xs text-slate-500">{label}</p>
              <p className="mt-2 font-mono text-xl font-semibold text-slate-100">{value}</p>
              <p className="mt-1 text-[11px] text-slate-600">{note}</p>
            </div>
          ))}
        </div>

        {error && <div className="rounded-lg bg-red-500/10 p-3 text-sm text-red-400">{error}</div>}
        {message && <div className="rounded-lg bg-emerald-500/10 p-3 text-sm text-emerald-400">{message}</div>}

        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search user, email or exchange"
            className="min-w-0 flex-1 rounded-lg border border-slate-700 bg-[#111827] px-3 py-2 text-sm outline-none focus:border-blue-500"
          />
          <select value={provider} onChange={(event) => setProvider(event.target.value as "all" | Provider)} className="rounded-lg border border-slate-700 bg-[#111827] px-3 py-2 text-sm">
            <option value="all">All exchanges</option>
            <option value="bybit">Bybit</option>
            <option value="binance">Binance</option>
            <option value="okx">OKX</option>
            <option value="kraken">Kraken</option>
          </select>
        </div>

        {loading ? (
          <div className="py-20 text-center text-sm text-slate-500">Syncing connected exchange accounts…</div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-slate-800 bg-[#111827]">
            <table className="w-full min-w-[1050px] text-sm">
              <thead>
                <tr className="border-b border-slate-800 text-left text-xs text-slate-500">
                  <th className="px-4 py-3 font-medium">User</th>
                  <th className="px-4 py-3 font-medium">Exchange</th>
                  <th className="px-4 py-3 font-medium">TrustPoint wallet</th>
                  <th className="px-4 py-3 font-medium">Exchange value</th>
                  <th className="px-4 py-3 font-medium">Copy / P&amp;L</th>
                  <th className="px-4 py-3 font-medium">Connection</th>
                  <th className="px-4 py-3 font-medium">Withdrawal help</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((account) => {
                  const assistId = `${account.user.id}:${account.provider}`;
                  return (
                    <tr key={assistId} className="border-b border-slate-800/60 align-top last:border-0">
                      <td className="px-4 py-3">
                        <div className="font-medium text-slate-200">{account.user.fullName}</div>
                        <div className="mt-0.5 text-xs text-slate-500">{account.user.email}</div>
                        {!account.user.isActive && <span className="mt-1 inline-flex rounded bg-red-500/10 px-1.5 py-0.5 text-[10px] text-red-400">Disabled user</span>}
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-medium">{names[account.provider]}</div>
                        <div className="mt-1 font-mono text-[11px] text-slate-600">{account.apiKeyHint}</div>
                      </td>
                      <td className="px-4 py-3 font-mono text-slate-300">{money(account.user.balance)}</td>
                      <td className="px-4 py-3">
                        {account.syncError ? (
                          <div className="max-w-[220px] text-xs leading-5 text-red-400">Sync error: {account.syncError}</div>
                        ) : (
                          <>
                            <div className="font-mono font-medium text-slate-200">{money(account.totalUsd)}</div>
                            <div className="mt-1 text-[10px] uppercase tracking-[.12em] text-slate-600">{account.valuation} valuation</div>
                          </>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        {account.provider === "bybit" && account.copyTradingUsd !== undefined && (
                          <div className="font-mono text-emerald-400">Copy {money(account.copyTradingUsd)}</div>
                        )}
                        {account.unrealizedPnl !== undefined && (
                          <div className={`mt-1 font-mono text-xs ${account.unrealizedPnl > 0 ? "text-emerald-400" : account.unrealizedPnl < 0 ? "text-red-400" : "text-slate-500"}`}>
                            P/L {money(account.unrealizedPnl)}
                          </div>
                        )}
                        {account.provider !== "bybit" && account.unrealizedPnl === undefined && <span className="text-xs text-slate-600">—</span>}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-500">
                        <div>Trade-enabled key</div>
                        <div className="mt-0.5 text-[10px] text-emerald-500">No external withdrawal permission</div>
                        <div className="mt-1">{account.lastSyncedAt ? new Date(account.lastSyncedAt).toLocaleString() : "Not synced yet"}</div>
                      </td>
                      <td className="px-4 py-3">
                        <button
                          onClick={() => openAssistance(account)}
                          disabled={assisting === assistId}
                          className="rounded-lg border border-amber-400/20 bg-amber-400/10 px-3 py-2 text-xs font-medium text-amber-300 hover:bg-amber-400/15 disabled:opacity-50"
                        >
                          {assisting === assistId ? "Opening…" : "Open assistance"}
                        </button>
                        <p className="mt-2 max-w-[190px] text-[10px] leading-4 text-slate-600">Creates a support case. It does not bypass the user&apos;s exchange withdrawal authorization.</p>
                      </td>
                    </tr>
                  );
                })}
                {filtered.length === 0 && (
                  <tr><td colSpan={7} className="px-4 py-12 text-center text-slate-500">No connected exchange accounts found.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AdminShell>
  );
}
