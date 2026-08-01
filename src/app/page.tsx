import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { TradingViewWidget } from "@/components/TradingViewWidget";
import { BitcoinConverter } from "@/components/BitcoinConverter";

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
    { title: "Crypto", symbols: [
      { s: "BITSTAMP:BTCUSD", d: "Bitcoin" },
      { s: "BITSTAMP:ETHUSD", d: "Ethereum" },
      { s: "BINANCE:SOLUSDT", d: "Solana" },
      { s: "BINANCE:BNBUSDT", d: "BNB" },
    ] },
    { title: "Forex", symbols: [
      { s: "FX:EURUSD", d: "EUR / USD" },
      { s: "FX:GBPUSD", d: "GBP / USD" },
      { s: "FX:USDJPY", d: "USD / JPY" },
      { s: "FX:AUDUSD", d: "AUD / USD" },
    ] },
    { title: "Stocks", symbols: [
      { s: "NASDAQ:AAPL", d: "Apple" },
      { s: "NASDAQ:NVDA", d: "NVIDIA" },
      { s: "NASDAQ:MSFT", d: "Microsoft" },
      { s: "NASDAQ:TSLA", d: "Tesla" },
    ] },
  ],
};

const platformTools = [
  {
    title: "Live market workspace",
    description: "Follow crypto, forex, equities and indices with interactive third-party market charts and switch symbols without leaving your account.",
    path: "M3 3v18h18M7 15l4-4 3 3 6-7",
  },
  {
    title: "Account overview",
    description: "See your available balance, completed deposits, processed withdrawals, net funding and verified account activity in one dashboard.",
    path: "M4 5h16v14H4zM8 9h8M8 13h5",
  },
  {
    title: "Funding history",
    description: "Every submitted deposit and withdrawal request has a date, method, amount and review status that stays visible in your account.",
    path: "M12 3v18m-4-4 4 4 4-4M8 7l4-4 4 4",
  },
  {
    title: "Customer care",
    description: "Get guided help for account access, deposits and withdrawals, with direct Telegram and email handoff when a worker is needed.",
    path: "M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4zM8 9h8M8 13h5",
  },
];

const fundingMethods = [
  { symbol: "BTC", name: "Bitcoin", network: "Bitcoin network", tone: "from-orange-500/20 to-amber-500/5 text-orange-500" },
  { symbol: "USDT", name: "USDT", network: "TRC20 · Recommended", tone: "from-emerald-500/20 to-teal-500/5 text-emerald-500" },
  { symbol: "USDT", name: "USDT", network: "ERC20 network", tone: "from-blue-500/20 to-indigo-500/5 text-blue-500" },
  { symbol: "ETH", name: "Ethereum", network: "Ethereum network", tone: "from-violet-500/20 to-indigo-500/5 text-violet-500" },
  { symbol: "SOL", name: "Solana", network: "Solana network", tone: "from-fuchsia-500/20 to-cyan-500/5 text-fuchsia-500" },
  { symbol: "USDC", name: "USD Coin", network: "Solana network", tone: "from-sky-500/20 to-blue-500/5 text-sky-500" },
  { symbol: "PP", name: "PayPal", network: "Customer-care assisted", tone: "from-blue-600/20 to-sky-500/5 text-blue-500" },
];

const steps = [
  { number: "01", title: "Create your account", description: "Enter your own account details and set a private password. You are signed in after successful registration." },
  { number: "02", title: "Choose a funding method", description: "Select any method currently enabled by the administrator and review its network, minimum and instructions." },
  { number: "03", title: "Submit a transaction reference", description: "Enter the amount and transaction ID so the deposit can be checked against the actual payment." },
  { number: "04", title: "Follow every update", description: "Track pending, processing, approved, completed or rejected activity directly from your account history." },
];

const faqs = [
  { question: "Where do market prices come from?", answer: "Trustpoint embeds TradingView widgets for market research. Exchange availability and quote delay depend on the instrument and TradingView data source." },
  { question: "How are deposit addresses provided?", answer: "Wallet addresses are managed by the Trustpoint administrator and loaded from the database. Never send funds when a method says its address is not configured." },
  { question: "How does PayPal funding work?", answer: "PayPal instructions are provided through Customer Care. Open the PayPal method and contact the team using the Telegram or email button before sending a payment." },
  { question: "Can I see the status of my withdrawal?", answer: "Yes. Withdrawal requests remain in your history with their method, amount, destination, date and current review status." },
];

const fundingLevels = [250, 500, 1_000, 2_500, 5_000, 10_000, 20_000];

export default function LandingPage() {
  return (
    <div className="min-h-screen overflow-hidden bg-background">
      <Navbar variant="marketing" />

      <main>
        <section className="relative flex min-h-[calc(100svh-4rem)] items-center px-5 py-20 sm:px-8">
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <div className="absolute left-1/2 top-1/3 h-[440px] w-[900px] -translate-x-1/2 rounded-full bg-accent/12 blur-[130px]" />
            <div className="absolute -right-32 top-20 h-72 w-72 rounded-full bg-violet-500/10 blur-[100px]" />
            <div className="absolute inset-0 opacity-[0.035] [background-image:linear-gradient(var(--foreground)_1px,transparent_1px),linear-gradient(90deg,var(--foreground)_1px,transparent_1px)] [background-size:64px_64px]" />
          </div>

          <div className="relative mx-auto w-full max-w-6xl text-center">
            <div className="mx-auto mb-6 flex w-fit items-center gap-2 rounded-full border border-accent/20 bg-accent/5 px-4 py-2 text-xs font-medium text-accent">
              <span className="h-2 w-2 rounded-full bg-success shadow-[0_0_0_5px_rgba(34,197,94,0.12)]" />
              Live market research and account management
            </div>
            <h1 className="mx-auto max-w-5xl text-5xl font-semibold leading-[0.98] tracking-[-0.055em] sm:text-7xl lg:text-[92px]">
              A clearer way to follow markets and funds.
            </h1>
            <p className="mx-auto mt-7 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
              Trustpoint brings live market context, account funding, transaction history and customer care into one responsive workspace.
            </p>
            <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
              <Link href="/signup" className="rounded-xl bg-accent px-8 py-3.5 text-base font-semibold text-white shadow-lg shadow-accent/20 transition hover:-translate-y-0.5 hover:bg-accent-hover">Create Account</Link>
              <Link href="#platform" className="rounded-xl border border-card-border bg-card/50 px-8 py-3.5 text-base font-semibold transition hover:border-accent/40 hover:bg-card">See the platform</Link>
            </div>
            <div className="mx-auto mt-16 grid max-w-3xl grid-cols-1 gap-3 text-left sm:grid-cols-3">
              {["Live multi-market widgets", "Admin-reviewed funding", "Telegram & email support"].map((item) => (
                <div key={item} className="flex items-center gap-2 rounded-xl border border-card-border/70 bg-card/50 px-4 py-3 text-xs text-muted backdrop-blur">
                  <span className="text-success">✓</span>{item}
                </div>
              ))}
            </div>
          </div>
        </section>

        <div className="h-[74px] overflow-hidden border-y border-card-border bg-[#0b0e11]">
          <TradingViewWidget title="Live market ticker" script="ticker-tape" config={tickerConfig} />
        </div>

        <section id="platform" className="px-5 py-24 sm:px-8 lg:py-32">
          <div className="mx-auto max-w-6xl">
            <div className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:items-end">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">The Trustpoint workspace</p>
                <h2 className="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl">Everything important stays in view.</h2>
              </div>
              <p className="max-w-2xl text-base leading-relaxed text-muted lg:justify-self-end">Move from live market research to deposits, withdrawals and verified activity without losing context. Each value shown in your account comes from actual stored account records.</p>
            </div>

            <div className="mt-12 grid gap-4 sm:grid-cols-2">
              {platformTools.map((tool, index) => (
                <article key={tool.title} className="group relative overflow-hidden rounded-2xl border border-card-border bg-card p-6 transition hover:-translate-y-1 hover:border-accent/30 sm:p-8">
                  <span className="absolute right-5 top-4 font-mono text-5xl font-semibold text-foreground/[0.035]">0{index + 1}</span>
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-accent/10 text-accent">
                    <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={tool.path} /></svg>
                  </div>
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
              <p className="mt-6 text-base leading-8 text-muted">Follow major cryptocurrencies, forex pairs and listed equities. Switch market groups, inspect daily movement and open the advanced chart when you need a deeper view.</p>
              <div className="mt-8 space-y-4">
                {["Crypto, forex and equity watchlists", "Interactive symbol selection and chart periods", "Clear disclosure when exchange quotes are delayed"].map((item) => (
                  <div key={item} className="flex items-start gap-3 text-sm"><span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-success/10 text-xs text-success">✓</span><span>{item}</span></div>
                ))}
              </div>
              <Link href="/trade" className="mt-9 inline-flex items-center gap-2 text-sm font-semibold text-accent hover:underline">Open market workspace <span>→</span></Link>
            </div>
            <div className="overflow-hidden rounded-3xl border border-white/10 bg-[#0b0e11] shadow-2xl shadow-black/20">
              <div className="flex items-center justify-between border-b border-white/10 px-5 py-4 text-white"><div><p className="font-semibold">Market overview</p><p className="mt-0.5 text-xs text-slate-400">Third-party market data</p></div><span className="flex items-center gap-2 text-xs text-slate-400"><span className="h-2 w-2 rounded-full bg-success" /> Live widget</span></div>
              <div className="h-[520px]"><TradingViewWidget title="Homepage market overview" script="market-overview" config={marketOverviewConfig} /></div>
            </div>
          </div>
        </section>

        <section id="how-it-works" className="px-5 py-24 sm:px-8 lg:py-32">
          <div className="mx-auto max-w-6xl">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">How it works</p>
              <h2 className="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl">From account creation to clear records.</h2>
              <p className="mt-5 text-base leading-relaxed text-muted">A straightforward flow designed to keep funding instructions and account status easy to understand.</p>
            </div>
            <div className="mt-14 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              {steps.map((step) => (
                <article key={step.number} className="rounded-2xl border border-card-border bg-card p-6">
                  <span className="font-mono text-xs font-semibold text-accent">{step.number}</span>
                  <h3 className="mt-8 text-lg font-semibold">{step.title}</h3>
                  <p className="mt-3 text-sm leading-7 text-muted">{step.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="funding" className="border-y border-card-border bg-card/30 px-5 py-24 sm:px-8 lg:py-32">
          <div className="mx-auto max-w-6xl">
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">Flexible funding</p>
                <h2 className="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl">Choose the method that fits.</h2>
              </div>
              <p className="max-w-md text-sm leading-7 text-muted">Only enabled methods appear inside the account. Wallet addresses, minimums and confirmation details are controlled from the admin dashboard.</p>
            </div>
            <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {fundingMethods.map((method) => (
                <article key={`${method.name}-${method.network}`} className="rounded-2xl border border-card-border bg-card p-5 transition hover:border-accent/30">
                  <div className={`flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br text-xs font-bold ${method.tone}`}>{method.symbol}</div>
                  <h3 className="mt-5 font-semibold">{method.name}</h3>
                  <p className="mt-1 text-xs text-muted">{method.network}</p>
                </article>
              ))}
              <Link href="/signup" className="flex min-h-36 flex-col justify-between rounded-2xl bg-accent p-5 text-white transition hover:bg-accent-hover">
                <span className="text-xs font-medium text-blue-100">Get started</span>
                <span className="flex items-end justify-between gap-4 font-semibold">Create an account <span className="text-xl">→</span></span>
              </Link>
            </div>
          </div>
        </section>

        <section className="px-5 py-24 sm:px-8 lg:py-32">
          <div className="mx-auto max-w-6xl">
            <div className="mx-auto max-w-3xl text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">Funding guide</p>
              <h2 className="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl">Choose an account funding level.</h2>
              <p className="mt-5 text-sm leading-7 text-muted">These levels describe funding amounts only. They do not promise or guarantee profit, yield, bonuses or investment returns.</p>
            </div>
            <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {fundingLevels.map((amount, index) => (
                <article key={amount} className="overflow-hidden rounded-2xl border border-card-border bg-card">
                  <div className="bg-[#0b0e11] px-5 py-4 text-white"><p className="text-xs text-slate-400">Level {index + 1}</p><h3 className="mt-1 font-semibold">{index === 0 ? "Starter" : index < 3 ? "Core" : index < 5 ? "Advanced" : "Premier"} funding</h3></div>
                  <div className="p-5"><p className="text-xs text-muted">Funding amount</p><p className="mt-2 text-2xl font-semibold">${amount.toLocaleString()}</p><p className="mt-4 text-xs leading-5 text-muted">Transaction records, account history and customer-care access included.</p><Link href="/signup" className="mt-5 block rounded-xl border border-card-border px-4 py-3 text-center text-sm font-semibold hover:border-accent/40">Create account</Link></div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="border-y border-card-border bg-[#0b0e11] px-5 py-24 text-white sm:px-8 lg:py-32">
          <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
            <div><p className="text-xs font-semibold uppercase tracking-[0.22em] text-blue-400">Bitcoin converter</p><h2 className="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl">Check a live estimate before continuing.</h2><p className="mt-6 max-w-xl text-sm leading-7 text-slate-400">Convert BTC, mBTC, μBTC or satoshis into USD, GBP or EUR using a current third-party market rate. Purchases continue securely on Paybis.</p></div>
            <BitcoinConverter />
          </div>
        </section>

        <section className="px-5 py-24 sm:px-8 lg:py-32">
          <div className="mx-auto grid max-w-6xl overflow-hidden rounded-3xl border border-card-border bg-card lg:grid-cols-2">
            <div className="p-7 sm:p-10 lg:p-14">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">Account protection</p>
              <h2 className="mt-4 text-4xl font-semibold tracking-tight">Built around controlled access and verifiable activity.</h2>
              <p className="mt-6 text-sm leading-7 text-muted">Passwords are stored as secure hashes, authenticated sessions use protected cookies, and administrator actions are separated from user account access.</p>
              <div className="mt-8 grid gap-3 sm:grid-cols-2">
                {["Hashed passwords", "Protected sessions", "Separate admin access", "Status-based reviews", "Database-backed records", "No hardcoded wallets"].map((item) => (
                  <div key={item} className="rounded-xl border border-card-border bg-background px-4 py-3 text-xs"><span className="mr-2 text-success">✓</span>{item}</div>
                ))}
              </div>
            </div>
            <div id="support" className="relative flex min-h-[420px] flex-col justify-end overflow-hidden bg-[#0b0e11] p-7 text-white sm:p-10 lg:p-14">
              <div className="absolute -right-16 -top-16 h-72 w-72 rounded-full bg-accent/30 blur-[90px]" />
              <div className="absolute bottom-24 left-10 h-40 w-40 rounded-full bg-violet-500/20 blur-[70px]" />
              <div className="relative">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4z" /><path d="M8 9h8M8 13h5" /></svg></span>
                <h3 className="mt-6 text-3xl font-semibold">Customer care when you need it.</h3>
                <p className="mt-4 max-w-md text-sm leading-7 text-slate-400">Start with guided assistance for common questions, then continue through the configured Telegram or support email for a human response.</p>
                <p className="mt-6 text-xs text-slate-500">Use the Customer Care button in the lower-right corner.</p>
              </div>
            </div>
          </div>
        </section>

        <section className="border-t border-card-border px-5 py-24 sm:px-8 lg:py-32">
          <div className="mx-auto max-w-4xl">
            <div className="text-center"><p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">Questions</p><h2 className="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl">Know how the platform works.</h2></div>
            <div className="mt-12 divide-y divide-card-border border-y border-card-border">
              {faqs.map((faq) => (
                <details key={faq.question} className="group py-5">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-5 text-base font-semibold"><span>{faq.question}</span><span className="text-xl font-light text-muted transition group-open:rotate-45">+</span></summary>
                  <p className="max-w-3xl pt-4 text-sm leading-7 text-muted">{faq.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="px-5 pb-24 sm:px-8 lg:pb-32">
          <div className="relative mx-auto max-w-6xl overflow-hidden rounded-3xl bg-accent px-6 py-16 text-center text-white sm:px-12 sm:py-20">
            <div className="absolute -left-20 -top-32 h-80 w-80 rounded-full bg-white/10 blur-[70px]" />
            <div className="relative"><p className="text-xs font-semibold uppercase tracking-[0.22em] text-blue-100">Your workspace is ready</p><h2 className="mx-auto mt-4 max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl">Create your Trustpoint account and keep every update in view.</h2><p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-blue-100">Complete the registration form with your own details, then access live markets, funding methods and account activity.</p><Link href="/signup" className="mt-8 inline-flex rounded-xl bg-white px-7 py-3.5 text-sm font-semibold text-blue-700 transition hover:-translate-y-0.5">Create Account</Link></div>
          </div>
        </section>
      </main>

      <footer className="border-t border-card-border bg-card/30 px-5 py-10 sm:px-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-5 text-center text-xs text-muted sm:flex-row sm:text-left">
          <div><p className="font-semibold text-foreground">Trustpoint</p><p className="mt-1">Live market research and account management.</p></div>
          <div className="flex flex-wrap justify-center gap-5"><Link href="/login" className="hover:text-foreground">Log in</Link><Link href="/signup" className="hover:text-foreground">Create account</Link><a href="#markets" className="hover:text-foreground">Markets</a><a href="#support" className="hover:text-foreground">Customer care</a></div>
          <p>© 2026 Trustpoint.</p>
        </div>
      </footer>
    </div>
  );
}
