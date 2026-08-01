import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { TradingViewWidget } from "@/components/TradingViewWidget";
import { BitcoinConverter } from "@/components/BitcoinConverter";

const PAYBIS_URL = "https://paybis.com/";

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

const marketOverviewConfig = {
  colorTheme: "dark",
  dateRange: "1D",
  showChart: true,
  locale: "en",
  width: "100%",
  height: "100%",
  isTransparent: true,
  showSymbolLogo: true,
  showFloatingTooltip: false,
  tabs: [
    {
      title: "Crypto",
      symbols: [
        { s: "BITSTAMP:BTCUSD", d: "Bitcoin" },
        { s: "BITSTAMP:ETHUSD", d: "Ethereum" },
        { s: "BINANCE:SOLUSDT", d: "Solana" },
        { s: "BINANCE:BNBUSDT", d: "BNB" },
      ],
    },
    {
      title: "Forex",
      symbols: [
        { s: "FX:EURUSD", d: "EUR / USD" },
        { s: "FX:GBPUSD", d: "GBP / USD" },
        { s: "FX:USDJPY", d: "USD / JPY" },
        { s: "FX:AUDUSD", d: "AUD / USD" },
      ],
    },
    {
      title: "Stocks",
      symbols: [
        { s: "NASDAQ:AAPL", d: "Apple" },
        { s: "NASDAQ:NVDA", d: "NVIDIA" },
        { s: "NASDAQ:MSFT", d: "Microsoft" },
        { s: "NASDAQ:TSLA", d: "Tesla" },
      ],
    },
  ],
};

const platformTools = [
  {
    title: "Live market workspace",
    description: "Follow crypto, forex, equities and indices with interactive third-party market charts.",
  },
  {
    title: "Account overview",
    description: "See your available balance, completed deposits, processed withdrawals and account activity.",
  },
  {
    title: "Funding history",
    description: "Every submitted deposit and withdrawal request stays visible with its current status.",
  },
  {
    title: "Customer care",
    description: "Get guided help for account access, deposits and withdrawals whenever assistance is needed.",
  },
];

const fundingMethods = [
  { symbol: "BTC", name: "Bitcoin", network: "Bitcoin network" },
  { symbol: "USDT", name: "USDT", network: "TRC20 · Recommended" },
  { symbol: "USDT", name: "USDT", network: "ERC20 network" },
  { symbol: "ETH", name: "Ethereum", network: "Ethereum network" },
  { symbol: "SOL", name: "Solana", network: "Solana network" },
  { symbol: "USDC", name: "USD Coin", network: "Solana network" },
  { symbol: "PP", name: "PayPal", network: "Customer-care assisted" },
];

const fundingPlans = [
  {
    name: "Starter Plan",
    amount: "$250",
    rows: ["Minimum funding $250", "Maximum funding $10,000", "Referral program available", "24/7 support included"],
  },
  {
    name: "Standard Plan",
    amount: "$500",
    rows: ["Minimum funding $500", "Maximum funding $25,000", "Referral program available", "24/7 support included"],
  },
  {
    name: "Premium Plan",
    amount: "$1,000",
    rows: ["Minimum funding $1,000", "Maximum funding $100,000", "Referral program available", "24/7 support included"],
  },
];

const highlights = [
  ["Multi-market access", "Crypto, forex, equities and indices in one workspace."],
  ["Responsive dashboard", "Built for mobile, tablet and desktop use."],
  ["Transaction visibility", "Track deposits, withdrawals and account activity."],
  ["Guided support", "Get help when you need assistance with your account."],
];

const securityItems = [
  "Secure password hashing",
  "Protected account sessions",
  "Admin-reviewed transactions",
  "Database-backed records",
  "No hardcoded wallet addresses",
  "Clear activity status tracking",
];

const userBenefits = [
  {
    title: "Simple to navigate",
    text: "Move between markets, balances, funding and support without unnecessary complexity.",
  },
  {
    title: "Clear account records",
    text: "Every submitted request remains visible with its date, method, amount and status.",
  },
  {
    title: "Built for any screen",
    text: "Use the platform comfortably from a phone, tablet or desktop browser.",
  },
];

const faqs = [
  {
    question: "Where do market prices come from?",
    answer: "Trustpoint embeds TradingView widgets for market research. Quote availability and delay depend on the instrument and data source.",
  },
  {
    question: "How are deposit addresses provided?",
    answer: "Wallet addresses are managed by the Trustpoint administrator and loaded from the database.",
  },
  {
    question: "How does PayPal funding work?",
    answer: "PayPal instructions are provided through Customer Care before a payment is made.",
  },
  {
    question: "Can I see the status of my withdrawal?",
    answer: "Yes. Withdrawal requests remain in your history with their amount, destination, date and current status.",
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen overflow-hidden bg-background">
      <Navbar variant="marketing" />

      <main>
        <section className="relative flex min-h-[calc(100svh-4rem)] items-center px-5 py-20 sm:px-8">
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <div className="absolute left-1/2 top-1/3 h-[520px] w-[980px] -translate-x-1/2 rounded-full bg-accent/15 blur-[145px]" />
            <div className="absolute -right-32 top-20 h-72 w-72 rounded-full bg-violet-500/12 blur-[100px]" />
            <div className="absolute -left-24 bottom-10 h-64 w-64 rounded-full bg-cyan-500/10 blur-[100px]" />
            <div className="absolute inset-0 opacity-[0.035] [background-image:linear-gradient(var(--foreground)_1px,transparent_1px),linear-gradient(90deg,var(--foreground)_1px,transparent_1px)] [background-size:56px_56px]" />
          </div>

          <div className="relative mx-auto w-full max-w-6xl text-center">
            <div className="mx-auto mb-6 flex w-fit items-center gap-2 rounded-full border border-accent/20 bg-accent/5 px-4 py-2 text-xs font-medium text-accent backdrop-blur">
              <span className="h-2 w-2 rounded-full bg-success shadow-[0_0_0_5px_rgba(34,197,94,0.12)]" />
              Live market research and account management
            </div>
            <h1 className="mx-auto max-w-5xl text-5xl font-semibold leading-[0.98] tracking-[-0.055em] sm:text-7xl lg:text-[92px]">
              Trade smarter. Keep every move in view.
            </h1>
            <p className="mx-auto mt-7 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
              Trustpoint brings live market context, account funding, transaction history and customer care into one polished responsive workspace.
            </p>
            <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
              <Link href="/signup" className="rounded-xl bg-accent px-8 py-3.5 text-base font-semibold text-white shadow-lg shadow-accent/20 transition hover:-translate-y-0.5 hover:bg-accent-hover">
                Start Investing
              </Link>
              <Link href="#markets" className="rounded-xl border border-card-border bg-card/50 px-8 py-3.5 text-base font-semibold backdrop-blur transition hover:border-accent/40 hover:bg-card">
                View Markets
              </Link>
            </div>
            <div className="mx-auto mt-16 grid max-w-4xl gap-3 text-left sm:grid-cols-2 lg:grid-cols-4">
              {highlights.map(([title, text]) => (
                <div key={title} className="rounded-2xl border border-card-border/70 bg-card/55 p-4 backdrop-blur">
                  <p className="text-sm font-semibold">{title}</p>
                  <p className="mt-2 text-xs leading-5 text-muted">{text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <div className="h-[74px] overflow-hidden border-y border-card-border bg-[#0b0e11]">
          <TradingViewWidget title="Live market ticker" script="ticker-tape" config={tickerConfig} />
        </div>

        <section className="px-5 py-24 sm:px-8 lg:py-32">
          <div className="mx-auto max-w-6xl">
            <div className="mx-auto max-w-3xl text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">The Trustpoint workspace</p>
              <h2 className="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl">Everything important stays in view.</h2>
              <p className="mt-5 text-sm leading-7 text-muted">A cleaner, more focused way to follow markets and manage account activity.</p>
            </div>
            <div className="mt-12 grid gap-4 sm:grid-cols-2">
              {platformTools.map((tool, index) => (
                <article key={tool.title} className="group relative overflow-hidden rounded-3xl border border-card-border bg-card p-7 transition hover:-translate-y-1 hover:border-accent/30">
                  <span className="absolute right-5 top-4 font-mono text-6xl font-semibold text-foreground/[0.035]">0{index + 1}</span>
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent/10 text-accent">✓</div>
                  <h3 className="mt-6 text-xl font-semibold">{tool.title}</h3>
                  <p className="mt-3 max-w-xl text-sm leading-7 text-muted">{tool.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="markets" className="border-y border-card-border bg-card/30 px-5 py-24 sm:px-8 lg:py-32">
          <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[0.72fr_1.28fr] lg:items-center">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">Live market context</p>
              <h2 className="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl">Research several markets from one screen.</h2>
              <p className="mt-6 text-base leading-8 text-muted">Follow major cryptocurrencies, forex pairs and listed equities with live third-party market widgets.</p>
              <div className="mt-8 space-y-3">
                {["Crypto, forex and equity watchlists", "Interactive chart periods and symbols", "Responsive mobile and desktop experience"].map((item) => (
                  <div key={item} className="flex items-center gap-3 text-sm"><span className="flex h-6 w-6 items-center justify-center rounded-full bg-success/10 text-success">✓</span>{item}</div>
                ))}
              </div>
              <Link href="/trade" className="mt-9 inline-flex items-center gap-2 text-sm font-semibold text-accent hover:underline">
                Open market workspace <span>→</span>
              </Link>
            </div>
            <div className="overflow-hidden rounded-3xl border border-white/10 bg-[#0b0e11] shadow-2xl shadow-black/20">
              <div className="flex items-center justify-between border-b border-white/10 px-5 py-4 text-white">
                <div><p className="font-semibold">Market overview</p><p className="mt-0.5 text-xs text-slate-400">Third-party market data</p></div>
                <span className="flex items-center gap-2 text-xs text-slate-400"><span className="h-2 w-2 rounded-full bg-success" />Live widget</span>
              </div>
              <div className="h-[520px]"><TradingViewWidget title="Homepage market overview" script="market-overview" config={marketOverviewConfig} /></div>
            </div>
          </div>
        </section>

        <section className="px-5 py-24 sm:px-8 lg:py-32">
          <div className="mx-auto max-w-6xl">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">Flexible funding</p>
              <h2 className="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl">Choose the method that fits.</h2>
            </div>
            <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {fundingMethods.map((method) => (
                <article key={`${method.name}-${method.network}`} className="rounded-2xl border border-card-border bg-card p-5 transition hover:-translate-y-1 hover:border-accent/30">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-accent/10 text-xs font-bold text-accent">{method.symbol}</div>
                  <h3 className="mt-5 font-semibold">{method.name}</h3>
                  <p className="mt-1 text-xs text-muted">{method.network}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="plans" className="border-y border-card-border bg-[#f3f3f3] px-4 py-20 text-[#222] sm:px-8 lg:py-28">
          <div className="mx-auto max-w-5xl">
            <div className="text-center">
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#4f8fb8]">Funding options</p>
              <h2 className="mt-3 text-4xl font-medium tracking-tight sm:text-6xl">Choose Investment</h2>
              <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-[#666]">Select a funding level and continue through Paybis. Funding does not guarantee profit or returns.</p>
            </div>

            <div className="mx-auto mt-12 grid max-w-3xl gap-8">
              {fundingPlans.map((plan) => (
                <article key={plan.name} className="overflow-hidden border border-[#dedede] bg-white shadow-[0_18px_55px_rgba(0,0,0,0.08)]">
                  <div className="bg-[#101010] px-6 py-7 text-center text-white">
                    <h3 className="text-2xl font-normal sm:text-3xl">{plan.name}</h3>
                  </div>
                  <div>
                    {plan.rows.map((row, index) => (
                      <div key={row} className={`border-b border-[#e6e6e6] px-5 py-6 text-center text-lg sm:text-xl ${index === 0 ? "font-medium text-[#222]" : "text-[#888]"}`}>
                        {row}
                      </div>
                    ))}
                  </div>
                  <div className="bg-[#f3f3f3] px-5 py-5 text-center">
                    <a href={PAYBIS_URL} target="_blank" rel="noopener noreferrer" className="inline-flex min-w-40 items-center justify-center bg-[#4f8fb8] px-8 py-4 text-lg font-medium text-white transition hover:-translate-y-0.5 hover:bg-[#417da3]">
                      Invest
                    </a>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="border-b border-card-border bg-[#0b0e11] px-5 py-24 text-white sm:px-8 lg:py-32">
          <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-blue-400">Bitcoin converter</p>
              <h2 className="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl">Check a live estimate before continuing.</h2>
              <p className="mt-6 max-w-xl text-sm leading-7 text-slate-400">Convert BTC into USD, GBP or EUR using a current third-party market rate. Purchases continue securely on Paybis.</p>
            </div>
            <BitcoinConverter />
          </div>
        </section>

        <section className="px-5 py-24 sm:px-8 lg:py-32">
          <div className="mx-auto max-w-6xl">
            <div className="mx-auto max-w-3xl text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">Designed around clarity</p>
              <h2 className="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl">A smoother experience from the first click.</h2>
            </div>
            <div className="mt-12 grid gap-5 md:grid-cols-3">
              {userBenefits.map((item) => (
                <article key={item.title} className="rounded-3xl border border-card-border bg-card p-7">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent/10 text-xl text-accent">✦</div>
                  <h3 className="mt-6 text-xl font-semibold">{item.title}</h3>
                  <p className="mt-3 text-sm leading-7 text-muted">{item.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="border-y border-card-border bg-card/30 px-5 py-24 sm:px-8 lg:py-32">
          <div className="mx-auto grid max-w-6xl overflow-hidden rounded-3xl border border-card-border bg-card lg:grid-cols-[1.05fr_0.95fr]">
            <div className="p-7 sm:p-10 lg:p-14">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">Platform protection</p>
              <h2 className="mt-4 text-4xl font-semibold tracking-tight">Security-focused account architecture.</h2>
              <p className="mt-6 text-sm leading-7 text-muted">Trustpoint uses protected sessions, securely hashed passwords and database-backed records to keep account access and transaction history organized.</p>
              <div className="mt-8 grid gap-3 sm:grid-cols-2">
                {securityItems.map((item) => (
                  <div key={item} className="rounded-xl border border-card-border bg-background px-4 py-3 text-xs"><span className="mr-2 text-success">✓</span>{item}</div>
                ))}
              </div>
            </div>
            <div className="relative flex min-h-[420px] items-end overflow-hidden bg-[#0b0e11] p-8 text-white sm:p-12">
              <div className="absolute -right-16 -top-16 h-72 w-72 rounded-full bg-accent/35 blur-[90px]" />
              <div className="absolute bottom-10 left-8 h-44 w-44 rounded-full bg-violet-500/20 blur-[70px]" />
              <div className="relative">
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-blue-300">Trustpoint support</p>
                <h3 className="mt-4 text-3xl font-semibold">Help is never far away.</h3>
                <p className="mt-4 max-w-md text-sm leading-7 text-slate-400">Use Customer Care for guidance with account access, deposits, withdrawals and general platform questions.</p>
              </div>
            </div>
          </div>
        </section>

        <section className="border-t border-card-border px-5 py-24 sm:px-8 lg:py-32">
          <div className="mx-auto max-w-4xl">
            <div className="text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">Questions</p>
              <h2 className="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl">Know how the platform works.</h2>
            </div>
            <div className="mt-12 divide-y divide-card-border border-y border-card-border">
              {faqs.map((faq) => (
                <details key={faq.question} className="group py-5">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-5 text-base font-semibold">
                    <span>{faq.question}</span><span className="text-xl font-light text-muted transition group-open:rotate-45">+</span>
                  </summary>
                  <p className="max-w-3xl pt-4 text-sm leading-7 text-muted">{faq.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="px-5 pb-24 sm:px-8 lg:pb-32">
          <div className="relative mx-auto max-w-6xl overflow-hidden rounded-3xl bg-accent px-6 py-16 text-center text-white sm:px-12 sm:py-20">
            <div className="absolute -left-20 -top-32 h-80 w-80 rounded-full bg-white/10 blur-[70px]" />
            <div className="relative">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-blue-100">Your workspace is ready</p>
              <h2 className="mx-auto mt-4 max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl">Create your Trustpoint account and keep every update in view.</h2>
              <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-blue-100">Access live markets, funding methods, account activity and customer care from one responsive dashboard.</p>
              <Link href="/signup" className="mt-8 inline-flex rounded-xl bg-white px-7 py-3.5 text-sm font-semibold text-blue-700 transition hover:-translate-y-0.5">Create Account</Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-card-border bg-card/30 px-5 py-10 sm:px-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-5 text-center text-xs text-muted sm:flex-row sm:text-left">
          <div><p className="font-semibold text-foreground">Trustpoint</p><p className="mt-1">Live market research and account management.</p></div>
          <div className="flex flex-wrap justify-center gap-5">
            <Link href="/login" className="hover:text-foreground">Log in</Link>
            <Link href="/signup" className="hover:text-foreground">Create account</Link>
            <Link href="/deposit" className="hover:text-foreground">Deposit</Link>
            <a href="#markets" className="hover:text-foreground">Markets</a>
            <a href="#plans" className="hover:text-foreground">Plans</a>
          </div>
          <p>© 2026 Trustpoint.</p>
        </div>
      </footer>
    </div>
  );
}
