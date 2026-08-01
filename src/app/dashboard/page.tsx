import { Navbar } from "@/components/Navbar";

const positions = [
  { symbol: "AAPL", qty: 120, avg: 198.4, price: 214.32, pnl: 1910.4, pnlPct: 8.03 },
  { symbol: "TSLA", qty: 45, avg: 261.2, price: 248.91, pnl: -553.05, pnlPct: -4.71 },
  { symbol: "NVDA", qty: 30, avg: 118.5, price: 131.72, pnl: 396.6, pnlPct: 11.16 },
  { symbol: "BTC", qty: 0.85, avg: 61200, price: 67420, pnl: 5287, pnlPct: 10.16 },
  { symbol: "ES", qty: 2, avg: 5780, price: 5842.25, pnl: 1245, pnlPct: 1.08 },
];

const activity = [
  { time: "14:32", text: "Bought 30 NVDA @ $131.40", type: "buy" },
  { time: "11:18", text: "Sold 15 TSLA @ $252.10", type: "sell" },
  { time: "09:45", text: "Deposit $25,000 received", type: "deposit" },
  { time: "Yesterday", text: "Bought 0.25 BTC @ $66,800", type: "buy" },
];

export default function DashboardPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar variant="app" />

      <main className="flex-1 max-w-[1400px] mx-auto w-full px-4 py-6 space-y-6">
        {/* Portfolio header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-sm text-muted mb-1">Total Portfolio Value</p>
            <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight font-mono">
              $128,450.32
            </h1>
            <p className="mt-1 text-success font-medium">
              +$2,341.18 <span className="text-sm">(+1.86%) today</span>
            </p>
          </div>
          <div className="flex gap-3">
            <a
              href="/trade"
              className="bg-accent hover:bg-accent-hover text-white text-sm font-medium px-5 py-2.5 rounded-lg transition"
            >
              Trade
            </a>
            <button className="border border-card-border hover:bg-card text-sm font-medium px-5 py-2.5 rounded-lg transition">
              Deposit
            </button>
          </div>
        </div>

        {/* Stats cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: "Buying Power", value: "$84,210.00", color: "text-success" },
            { label: "Open P&L", value: "+$8,285.95", color: "text-success" },
            { label: "Margin Used", value: "$12,450.00", color: "" },
            { label: "Day Trades Left", value: "3", color: "" },
          ].map((s) => (
            <div key={s.label} className="bg-card border border-card-border rounded-xl p-4">
              <p className="text-xs text-muted mb-1">{s.label}</p>
              <p className={`text-lg font-semibold font-mono ${s.color}`}>{s.value}</p>
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Allocation */}
          <div className="bg-card border border-card-border rounded-xl p-5">
            <h2 className="font-semibold mb-4">Asset Allocation</h2>
            <div className="space-y-3">
              {[
                { name: "Stocks", pct: 62, color: "bg-accent" },
                { name: "Options", pct: 18, color: "bg-violet-500" },
                { name: "Crypto", pct: 12, color: "bg-amber-500" },
                { name: "Futures", pct: 8, color: "bg-emerald-500" },
              ].map((a) => (
                <div key={a.name}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-muted">{a.name}</span>
                    <span className="font-mono">{a.pct}%</span>
                  </div>
                  <div className="h-2 bg-background rounded-full overflow-hidden">
                    <div className={`h-full ${a.color} rounded-full`} style={{ width: `${a.pct}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Positions */}
          <div className="lg:col-span-2 bg-card border border-card-border rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-card-border flex items-center justify-between">
              <h2 className="font-semibold">Open Positions</h2>
              <a href="/trade" className="text-sm text-accent hover:underline">
                View all
              </a>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-muted text-left border-b border-card-border">
                    <th className="px-5 py-3 font-medium">Symbol</th>
                    <th className="px-5 py-3 font-medium">Qty</th>
                    <th className="px-5 py-3 font-medium">Avg</th>
                    <th className="px-5 py-3 font-medium">Price</th>
                    <th className="px-5 py-3 font-medium text-right">P&L</th>
                  </tr>
                </thead>
                <tbody>
                  {positions.map((p) => (
                    <tr key={p.symbol} className="border-b border-card-border/60 hover:bg-background/50">
                      <td className="px-5 py-3 font-medium">{p.symbol}</td>
                      <td className="px-5 py-3 font-mono text-muted">{p.qty}</td>
                      <td className="px-5 py-3 font-mono text-muted">{p.avg.toLocaleString()}</td>
                      <td className="px-5 py-3 font-mono">{p.price.toLocaleString()}</td>
                      <td className={`px-5 py-3 font-mono text-right ${p.pnl >= 0 ? "text-success" : "text-danger"}`}>
                        {p.pnl >= 0 ? "+" : ""}
                        {p.pnl.toLocaleString(undefined, { maximumFractionDigits: 0 })} ({p.pnlPct > 0 ? "+" : ""}
                        {p.pnlPct}%)
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Recent activity */}
        <div className="bg-card border border-card-border rounded-xl p-5">
          <h2 className="font-semibold mb-4">Recent Activity</h2>
          <div className="space-y-3">
            {activity.map((a, i) => (
              <div key={i} className="flex items-center gap-4 text-sm">
                <span className="text-muted font-mono w-20 shrink-0">{a.time}</span>
                <span
                  className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                    a.type === "buy" ? "bg-success" : a.type === "sell" ? "bg-danger" : "bg-accent"
                  }`}
                />
                <span>{a.text}</span>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
