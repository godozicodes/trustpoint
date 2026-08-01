import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { TradingViewWidget } from "@/components/TradingViewWidget";

const tickerConfig = {
  symbols: [
    { proName: "BITSTAMP:BTCUSD", title: "Bitcoin" },
    { proName: "BITSTAMP:ETHUSD", title: "Ethereum" },
    { proName: "FX:EURUSD", title: "EUR / USD" },
    { proName: "NASDAQ:AAPL", title: "Apple" },
    { proName: "NASDAQ:NVDA", title: "NVIDIA" },
    { proName: "FOREXCOM:SPXUSD", title: "S&P 500" },
  ],
  showSymbolLogo: true,
  isTransparent: true,
  displayMode: "adaptive",
  colorTheme: "dark",
  locale: "en",
};

const features = [
  {
    title: "Live Market Charts",
    desc: "Research crypto, forex, equities and indices with interactive TradingView market widgets.",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M3 3v18h18" />
        <path d="M7 14l4-4 4 4 5-6" />
      </svg>
    ),
  },
  {
    title: "Clear Account Activity",
    desc: "See submitted deposits, withdrawal requests and recorded account events in one focused workspace.",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <circle cx="12" cy="12" r="10" />
        <path d="M12 6v6l4 2" />
      </svg>
    ),
  },
  {
    title: "Multi-Market Research",
    desc: "Move between crypto, forex, major stocks and global indices without leaving your dashboard.",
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
          Markets, funds, clarity.
          <br />
          <span className="text-muted">One focused workspace.</span>
        </h1>
        <p className="relative mt-6 text-lg text-muted max-w-xl">
          Follow live markets, manage account funding and keep a clear record
          of every verified account event.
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

      {/* Live market ticker */}
      <div className="h-[74px] overflow-hidden border-y border-card-border bg-[#0b0e11]">
        <TradingViewWidget title="Live market ticker" script="ticker-tape" config={tickerConfig} />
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
          <span>Protected account sessions</span>
          <span>•</span>
          <span>Verified account activity</span>
          <span>•</span>
          <span>Admin-reviewed funding</span>
          <span>•</span>
          <span>Live third-party market widgets</span>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-card-border py-10 text-center text-sm text-muted">
        <p>© 2026 Trustpoint. All rights reserved.</p>
      </footer>
    </div>
  );
}
