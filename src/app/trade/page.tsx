"use client";

import { useState } from "react";
import { Navbar } from "@/components/Navbar";

const watchlist = [
  { symbol: "AAPL", price: 214.32, change: 1.24, up: true },
  { symbol: "TSLA", price: 248.91, change: -0.87, up: false },
  { symbol: "NVDA", price: 131.72, change: 2.41, up: true },
  { symbol: "MSFT", price: 428.15, change: 0.56, up: true },
  { symbol: "BTC-USD", price: 67420, change: 2.14, up: true },
  { symbol: "ETH-USD", price: 3412, change: 1.56, up: true },
  { symbol: "ES", price: 5842.25, change: 0.32, up: true },
  { symbol: "NQ", price: 20418.5, change: -0.18, up: false },
];

const orderBook = {
  asks: [
    { price: 214.48, size: 320 },
    { price: 214.45, size: 180 },
    { price: 214.41, size: 540 },
    { price: 214.38, size: 210 },
    { price: 214.35, size: 890 },
  ],
  bids: [
    { price: 214.32, size: 450 },
    { price: 214.28, size: 620 },
    { price: 214.25, size: 310 },
    { price: 214.21, size: 780 },
    { price: 214.18, size: 240 },
  ],
};

const positions = [
  { symbol: "AAPL", qty: 120, avg: 198.4, pnl: 1910 },
  { symbol: "NVDA", qty: 30, avg: 118.5, pnl: 397 },
  { symbol: "BTC", qty: 0.85, avg: 61200, pnl: 5287 },
];

export default function TradePage() {
  const [side, setSide] = useState<"buy" | "sell">("buy");
  const [orderType, setOrderType] = useState("limit");
  const [qty, setQty] = useState("10");
  const [price, setPrice] = useState("214.32");
  const [selected, setSelected] = useState("AAPL");

  return (
    <div className="h-screen flex flex-col bg-background overflow-hidden">
      <Navbar variant="app" />

      <div className="flex-1 flex overflow-hidden">
        {/* Left: Watchlist */}
        <aside className="w-56 border-r border-card-border bg-card flex flex-col shrink-0">
          <div className="px-3 py-3 border-b border-card-border">
            <input
              placeholder="Search symbols…"
              className="w-full bg-background border border-card-border rounded-lg px-3 py-1.5 text-sm outline-none focus:border-accent"
            />
          </div>
          <div className="flex-1 overflow-y-auto">
            {watchlist.map((w) => (
              <button
                key={w.symbol}
                onClick={() => setSelected(w.symbol)}
                className={`w-full flex items-center justify-between px-3 py-2.5 text-sm hover:bg-background transition ${
                  selected === w.symbol ? "bg-accent/10 border-l-2 border-accent" : ""
                }`}
              >
                <span className="font-medium">{w.symbol}</span>
                <div className="text-right">
                  <div className="font-mono text-xs">{w.price.toLocaleString()}</div>
                  <div className={`text-xs font-mono ${w.up ? "text-success" : "text-danger"}`}>
                    {w.up ? "+" : ""}
                    {w.change}%
                  </div>
                </div>
              </button>
            ))}
          </div>
        </aside>

        {/* Center: Chart + Bottom panels */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Chart area */}
          <div className="flex-1 bg-card border-b border-card-border relative min-h-[320px]">
            <div className="absolute top-3 left-4 flex items-center gap-3 z-10">
              <span className="text-lg font-semibold">{selected}</span>
              <span className="font-mono text-success">214.32</span>
              <span className="text-sm text-success font-mono">+2.61 (+1.24%)</span>
            </div>
            {/* Simulated chart grid */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-full h-full p-8 opacity-40">
                <svg viewBox="0 0 800 300" className="w-full h-full" preserveAspectRatio="none">
                  <defs>
                    <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.3" />
                      <stop offset="100%" stopColor="#3b82f6" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M0 220 L50 200 L100 210 L150 180 L200 190 L250 150 L300 160 L350 120 L400 140 L450 100 L500 110 L550 80 L600 90 L650 60 L700 70 L750 40 L800 50"
                    fill="none"
                    stroke="#3b82f6"
                    strokeWidth="2"
                  />
                  <path
                    d="M0 220 L50 200 L100 210 L150 180 L200 190 L250 150 L300 160 L350 120 L400 140 L450 100 L500 110 L550 80 L600 90 L650 60 L700 70 L750 40 L800 50 L800 300 L0 300 Z"
                    fill="url(#chartGrad)"
                  />
                </svg>
              </div>
            </div>
            <div className="absolute bottom-3 left-4 flex gap-2 text-xs text-muted">
              {["1m", "5m", "15m", "1H", "4H", "1D", "1W"].map((tf) => (
                <button
                  key={tf}
                  className={`px-2 py-1 rounded ${tf === "15m" ? "bg-accent/20 text-accent" : "hover:bg-background"}`}
                >
                  {tf}
                </button>
              ))}
            </div>
          </div>

          {/* Bottom: Positions / Orders */}
          <div className="h-48 border-t border-card-border bg-card">
            <div className="flex border-b border-card-border text-sm">
              {["Positions", "Open Orders", "Order History", "Fills"].map((tab, i) => (
                <button
                  key={tab}
                  className={`px-4 py-2.5 ${i === 0 ? "text-accent border-b-2 border-accent" : "text-muted hover:text-foreground"}`}
                >
                  {tab}
                </button>
              ))}
            </div>
            <div className="overflow-auto h-[calc(100%-40px)]">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-muted text-left">
                    <th className="px-4 py-2 font-medium">Symbol</th>
                    <th className="px-4 py-2 font-medium">Qty</th>
                    <th className="px-4 py-2 font-medium">Avg Price</th>
                    <th className="px-4 py-2 font-medium text-right">Unrealized P&L</th>
                  </tr>
                </thead>
                <tbody>
                  {positions.map((p) => (
                    <tr key={p.symbol} className="border-t border-card-border/50">
                      <td className="px-4 py-2 font-medium">{p.symbol}</td>
                      <td className="px-4 py-2 font-mono">{p.qty}</td>
                      <td className="px-4 py-2 font-mono text-muted">{p.avg.toLocaleString()}</td>
                      <td className={`px-4 py-2 font-mono text-right ${p.pnl >= 0 ? "text-success" : "text-danger"}`}>
                        {p.pnl >= 0 ? "+" : ""}
                        {p.pnl.toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right: Order ticket + Order book */}
        <aside className="w-72 border-l border-card-border bg-card flex flex-col shrink-0">
          {/* Order ticket */}
          <div className="p-4 border-b border-card-border space-y-3">
            <div className="flex rounded-lg overflow-hidden border border-card-border">
              <button
                onClick={() => setSide("buy")}
                className={`flex-1 py-2 text-sm font-medium transition ${
                  side === "buy" ? "bg-success text-white" : "hover:bg-background"
                }`}
              >
                Buy
              </button>
              <button
                onClick={() => setSide("sell")}
                className={`flex-1 py-2 text-sm font-medium transition ${
                  side === "sell" ? "bg-danger text-white" : "hover:bg-background"
                }`}
              >
                Sell
              </button>
            </div>

            <div className="flex gap-1 text-xs">
              {["market", "limit", "stop"].map((t) => (
                <button
                  key={t}
                  onClick={() => setOrderType(t)}
                  className={`flex-1 py-1.5 rounded capitalize ${
                    orderType === t ? "bg-accent/20 text-accent" : "text-muted hover:bg-background"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>

            <div>
              <label className="text-xs text-muted">Quantity</label>
              <input
                value={qty}
                onChange={(e) => setQty(e.target.value)}
                className="w-full mt-1 bg-background border border-card-border rounded-lg px-3 py-2 text-sm font-mono outline-none focus:border-accent"
              />
            </div>

            {orderType !== "market" && (
              <div>
                <label className="text-xs text-muted">Limit Price</label>
                <input
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="w-full mt-1 bg-background border border-card-border rounded-lg px-3 py-2 text-sm font-mono outline-none focus:border-accent"
                />
              </div>
            )}

            <button
              className={`w-full py-2.5 rounded-lg text-sm font-medium text-white transition ${
                side === "buy" ? "bg-success hover:bg-green-600" : "bg-danger hover:bg-red-600"
              }`}
            >
              {side === "buy" ? "Buy" : "Sell"} {selected}
            </button>
          </div>

          {/* Order book */}
          <div className="flex-1 overflow-hidden flex flex-col">
            <div className="px-3 py-2 text-xs text-muted border-b border-card-border flex justify-between">
              <span>Order Book</span>
              <span>Size</span>
            </div>
            <div className="flex-1 overflow-y-auto text-xs font-mono">
              {/* Asks */}
              {orderBook.asks.map((a, i) => (
                <div key={i} className="flex justify-between px-3 py-1 hover:bg-danger/5">
                  <span className="text-danger">{a.price.toFixed(2)}</span>
                  <span className="text-muted">{a.size}</span>
                </div>
              ))}
              <div className="px-3 py-2 text-center text-sm font-semibold border-y border-card-border bg-background/50">
                214.32
              </div>
              {/* Bids */}
              {orderBook.bids.map((b, i) => (
                <div key={i} className="flex justify-between px-3 py-1 hover:bg-success/5">
                  <span className="text-success">{b.price.toFixed(2)}</span>
                  <span className="text-muted">{b.size}</span>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
