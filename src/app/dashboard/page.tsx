"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Navbar } from "@/components/Navbar";

type Summary = {
  user: { fullName: string; email: string; balance: number };
  totals: { completedDeposits: number; completedWithdrawals: number };
  deposits: Array<{
    id: string;
    amount: number;
    status: string;
    createdAt: string;
    method: { name: string; symbol: string };
  }>;
  withdrawals: Array<{
    id: string;
    amount: number;
    status: string;
    createdAt: string;
    method: { name: string; symbol: string };
  }>;
  trades: Array<{
    id: string;
    symbol: string;
    side: string;
    quantity: number;
    price: number;
    total: number;
    status: string;
    createdAt: string;
  }>;
};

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
      ...summary.deposits.map((item) => ({
        id: `deposit-${item.id}`,
        label: `Deposit via ${item.method.name}`,
        amount: item.amount,
        status: item.status,
        date: item.createdAt,
        direction: "in",
      })),
      ...summary.withdrawals.map((item) => ({
        id: `withdrawal-${item.id}`,
        label: `Withdrawal via ${item.method.name}`,
        amount: item.amount,
        status: item.status,
        date: item.createdAt,
        direction: "out",
      })),
      ...summary.trades.map((item) => ({
        id: `trade-${item.id}`,
        label: `${item.side === "buy" ? "Bought" : "Sold"} ${item.quantity} ${item.symbol}`,
        amount: item.total,
        status: item.status,
        date: item.createdAt,
        direction: item.side === "buy" ? "out" : "in",
      })),
    ]
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 10);
  }, [summary]);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar variant="app" />
      <main className="flex-1 max-w-[1200px] mx-auto w-full px-4 py-6 space-y-6">
        {error && <p className="text-sm text-red-500 bg-red-500/10 rounded-xl p-4">{error}</p>}
        {!summary ? (
          <div className="py-20 text-center text-muted">Loading your account…</div>
        ) : (
          <>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <p className="text-sm text-muted mb-1">Welcome back, {summary.user.fullName}</p>
                <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight font-mono">
                  ${summary.user.balance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </h1>
                <p className="mt-1 text-sm text-muted">Available account balance</p>
              </div>
              <div className="flex gap-3">
                <Link href="/deposit" className="bg-accent hover:bg-accent-hover text-white text-sm font-medium px-5 py-2.5 rounded-lg transition">
                  Deposit
                </Link>
                <Link href="/withdraw" className="border border-card-border hover:bg-card text-sm font-medium px-5 py-2.5 rounded-lg transition">
                  Withdraw
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: "Available Balance", value: summary.user.balance },
                { label: "Completed Deposits", value: summary.totals.completedDeposits },
                { label: "Completed Withdrawals", value: summary.totals.completedWithdrawals },
                { label: "Trades Recorded", value: summary.trades.length, count: true },
              ].map((stat) => (
                <div key={stat.label} className="bg-card border border-card-border rounded-xl p-4">
                  <p className="text-xs text-muted mb-1">{stat.label}</p>
                  <p className="text-lg font-semibold font-mono">
                    {stat.count ? stat.value : `$${stat.value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
                  </p>
                </div>
              ))}
            </div>

            <div className="grid lg:grid-cols-3 gap-6">
              <div className="bg-card border border-card-border rounded-xl p-5">
                <h2 className="font-semibold mb-4">Funds Overview</h2>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-muted">Available cash</span>
                  <span className="font-mono">100%</span>
                </div>
                <div className="h-2 bg-background rounded-full overflow-hidden">
                  <div className="h-full bg-accent rounded-full w-full" />
                </div>
                <p className="text-xs text-muted mt-4">
                  Asset allocation will update from actual filled trades and holdings.
                </p>
              </div>

              <div className="lg:col-span-2 bg-card border border-card-border rounded-xl overflow-hidden">
                <div className="px-5 py-4 border-b border-card-border flex items-center justify-between">
                  <h2 className="font-semibold">Trade History</h2>
                  <Link href="/trade" className="text-sm text-accent hover:underline">Open trade terminal</Link>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-muted text-left border-b border-card-border">
                        <th className="px-5 py-3 font-medium">Symbol</th>
                        <th className="px-5 py-3 font-medium">Side</th>
                        <th className="px-5 py-3 font-medium">Quantity</th>
                        <th className="px-5 py-3 font-medium">Price</th>
                        <th className="px-5 py-3 font-medium text-right">Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {summary.trades.map((trade) => (
                        <tr key={trade.id} className="border-b border-card-border/60">
                          <td className="px-5 py-3 font-medium">{trade.symbol}</td>
                          <td className="px-5 py-3 capitalize">{trade.side}</td>
                          <td className="px-5 py-3 font-mono text-muted">{trade.quantity}</td>
                          <td className="px-5 py-3 font-mono">${trade.price.toLocaleString()}</td>
                          <td className="px-5 py-3 font-mono text-right">${trade.total.toLocaleString()}</td>
                        </tr>
                      ))}
                      {summary.trades.length === 0 && (
                        <tr>
                          <td colSpan={5} className="px-5 py-10 text-center text-muted">No trades recorded yet</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            <div className="bg-card border border-card-border rounded-xl p-5">
              <h2 className="font-semibold mb-4">Recent Account Activity</h2>
              <div className="space-y-3">
                {activity.map((item) => (
                  <div key={item.id} className="flex items-center gap-4 text-sm">
                    <span className="text-muted text-xs w-36 shrink-0">{new Date(item.date).toLocaleString()}</span>
                    <span className={item.direction === "in" ? "w-2 h-2 rounded-full bg-success" : "w-2 h-2 rounded-full bg-accent"} />
                    <span className="flex-1">{item.label}</span>
                    <span className="font-mono">${item.amount.toLocaleString()}</span>
                    <span className="text-xs text-muted capitalize">{item.status}</span>
                  </div>
                ))}
                {activity.length === 0 && <p className="text-center text-sm text-muted py-8">No account activity yet</p>}
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
