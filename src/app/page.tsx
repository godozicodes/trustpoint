import Link from "next/link";
import { Navbar } from "@/components/Navbar";

const tickers = [
  { symbol: "AAPL", price: "214.32", change: "+1.24%", up: true },
  { symbol: "TSLA", price: "248.91", change: "-0.87%", up: false },
  { symbol: "BTC", price: "67,420", change: "+2.14%", up: true },
  { symbol: "ETH", price: "3,412", change: "+1.56%", up: true },
  { symbol: "ES", price: "5,842.25", change: "+0.32%", up: true },
  { symbol: "EUR/USD", price: "1.0842", change: "-0.05%", up: false },
];

const features = [
  {
    title: "Advanced Charting",
    desc: "TradingView-grade charts with 100+ indicators, drawings, and multi-timeframe analysis.",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M3 3v18h18" />
        <path d="M7 14l4-4 4 4 5-6" />
      </svg>
    ),
  },
  {
    title: "Ultra-low Latency",
    desc: "Direct market access and co-located infrastructure for professional execution speed.",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <circle cx="12" cy="12" r="10" />
        <path d="M12 6v6l4 2" />
      </svg>
    ),
  },
  {
    title: "Multi-Asset Access",
    desc: "Stocks, options, futures, forex and crypto — all in one unified account and terminal.",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <circle cx="12" cy="12" r="10" />
        <path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
      </svg>
    ),
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar variant="marketing" />

      {/* Hero */}
      <section className="relative flex-1 flex flex-col items-center justify-center px-6 pt-20 pb-16 text-center">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-accent/10 blur-[120px] rounded-full" />
        </div>

        <h1 className="relative text-4xl sm:text-5xl md:text-6xl font-semibold tracking-tight max-w-3xl leading-[1.1]">
          Trade with confidence.
          <br />
          <span className="text-muted">Built for serious traders.</span>
        </h1>
        <p className="relative mt-6 text-lg text-muted max-w-xl">
          Stocks, options, futures & crypto with institutional-grade tools,
          bank-level security, and zero compromises.
        </p>
        <div className="relative mt-10 flex flex-col sm:flex-row gap-3">
          <Link
            href="/signup"
            className="bg-accent hover:bg-accent-hover text-white font-medium px-8 py-3.5 rounded-xl transition text-base"
          >
            Create Account
          </Link>
          <Link
            href="/trade"
            className="border border-card-border hover:bg-card text-foreground font-medium px-8 py-3.5 rounded-xl transition text-base"
          >
            Explore Markets
          </Link>
        </div>
      </section>

      {/* Ticker */}
      <div className="border-y border-card-border bg-card/50 overflow-hidden">
        <div className="flex gap-10 py-3 px-6 text-sm font-mono whitespace-nowrap">
          {tickers.map((t) => (
            <div key={t.symbol} className="flex items-center gap-3">
              <span className="text-muted">{t.symbol}</span>
              <span className="font-medium">{t.price}</span>
              <span className={t.up ? "text-success" : "text-danger"}>{t.change}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Features */}
      <section id="features" className="max-w-6xl mx-auto px-6 py-24">
        <div className="grid md:grid-cols-3 gap-6">
          {features.map((f) => (
            <div
              key={f.title}
              className="bg-card border border-card-border rounded-2xl p-6 hover:border-accent/40 transition"
            >
              <div className="w-11 h-11 rounded-xl bg-accent/10 text-accent flex items-center justify-center mb-4">
                {f.icon}
              </div>
              <h3 className="text-lg font-semibold mb-2">{f.title}</h3>
              <p className="text-muted text-sm leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Trust bar */}
      <div className="border-t border-card-border py-8">
        <div className="max-w-6xl mx-auto px-6 flex flex-wrap justify-center gap-x-10 gap-y-3 text-sm text-muted">
          <span>Bank-level encryption</span>
          <span>•</span>
          <span>Regulated</span>
          <span>•</span>
          <span>2FA ready</span>
          <span>•</span>
          <span>99.99% uptime</span>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-card-border py-10 text-center text-sm text-muted">
        <p>© 2026 Trustpoint. All rights reserved.</p>
      </footer>
    </div>
  );
}
