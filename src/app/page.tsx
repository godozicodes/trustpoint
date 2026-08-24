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

const chartConfig = {
  autosize: true,
  symbol: "BITSTAMP:BTCUSD",
  interval: "60",
  timezone: "Etc/UTC",
  theme: "dark",
  style: "1",
  locale: "en",
  backgroundColor: "rgba(3, 14, 27, 1)",
  gridColor: "rgba(36, 58, 78, 0.35)",
  allow_symbol_change: true,
  calendar: false,
  support_host: "https://www.tradingview.com",
};

const marketRows = [
  { icon: "€", name: "EUR/USD", value: "1.08947", change: "+0.42%", tone: "cyan", path: "M2 26 12 18 22 23 34 9 47 16 58 8 72 12 86 4" },
  { icon: "₿", name: "BTC/USD", value: "67,892.45", change: "+1.85%", tone: "gold", path: "M2 25 14 21 26 24 36 13 48 17 60 7 72 11 86 3" },
  { icon: "Au", name: "Gold (XAU)", value: "2,346.80", change: "+0.65%", tone: "gold", path: "M2 22 13 25 25 14 37 18 49 10 61 16 73 7 86 12" },
  { icon: "NQ", name: "NASDAQ 100", value: "18,937.21", change: "+0.73%", tone: "cyan", path: "M2 25 14 17 25 20 37 11 49 15 60 6 72 10 86 4" },
  { icon: "WT", name: "Oil (WTI)", value: "78.64", change: "-0.21%", tone: "red", path: "M2 8 14 13 26 9 38 22 50 17 62 27 74 19 86 24" },
];

const features = [
  { icon: "◆", title: "Secure by Design", text: "Protected sessions, hashed passwords and admin-reviewed account activity." },
  { icon: "◉", title: "Copy Trading Ready", text: "Connect supported exchange accounts and manage strategy access from one place." },
  { icon: "ϟ", title: "Clear Withdrawals", text: "Follow every withdrawal request from submission through completion." },
  { icon: "↗", title: "Real-Time Insights", text: "Interactive TradingView charts across crypto, forex, stocks and indices." },
];

const stats = [
  { icon: "◎", value: "5", label: "Market Classes" },
  { icon: "◌", value: "7", label: "Funding Methods" },
  { icon: "↻", value: "24/7", label: "Account Access" },
  { icon: "▥", value: "Live", label: "Market Research" },
  { icon: "◫", value: "1", label: "Unified Workspace" },
];

const plans = [
  {
    name: "Starter",
    amount: "$250",
    note: "Minimum deposit",
    features: ["Access to all markets", "Account analytics", "24/7 platform access"],
  },
  {
    name: "Growth",
    amount: "$500",
    note: "Minimum deposit",
    featured: true,
    features: ["Advanced market tools", "Exchange account access", "Priority customer care"],
  },
  {
    name: "Premium",
    amount: "$1,000",
    note: "Minimum deposit",
    features: ["Full platform access", "Expanded account tools", "Priority customer care"],
  },
];

const markets = [
  { symbol: "€$", name: "FOREX", caption: "Major & minor pairs", className: "forex" },
  { symbol: "₿", name: "CRYPTO", caption: "Leading digital assets", className: "crypto" },
  { symbol: "Au", name: "COMMODITIES", caption: "Gold, silver & oil", className: "commodities" },
  { symbol: "⌁", name: "INDICES", caption: "Global market indices", className: "indices" },
  { symbol: "A", name: "STOCKS", caption: "Global equities", className: "stocks" },
];

const fundingMethods = [
  ["BTC", "Bitcoin"],
  ["USDT", "TRC20"],
  ["USDT", "ERC20"],
  ["ETH", "Ethereum"],
  ["SOL", "Solana"],
  ["USDC", "Solana"],
  ["PP", "PayPal assist"],
];

const faqs = [
  {
    question: "Where does the market data come from?",
    answer: "Trustpoint uses TradingView widgets for market research. Availability and quote delay depend on the selected instrument and data source.",
  },
  {
    question: "How are funding details provided?",
    answer: "Deposit methods and wallet details are managed from the protected Trustpoint admin portal and loaded from the platform database.",
  },
  {
    question: "How does PayPal funding work?",
    answer: "PayPal funding is customer-care assisted. Contact support for the current instructions before making a payment.",
  },
  {
    question: "Can I track my withdrawal?",
    answer: "Yes. Each withdrawal stays in your history with its amount, destination, date and current processing status.",
  },
];

function Sparkline({ path, tone }: { path: string; tone: string }) {
  return (
    <svg className={`tp-spark tp-spark-${tone}`} viewBox="0 0 88 32" aria-hidden="true">
      <path d={path} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function LandingPage() {
  return (
    <div className="trust-home">
      <Navbar variant="marketing" />

      <main>
        <section id="home" className="tp-hero">
          <div className="tp-hero-shade" />
          <div className="tp-shell tp-hero-grid">
            <div className="tp-hero-copy">
              <div className="tp-eyebrow"><span>◉</span> TRADE GLOBAL. MOVE WITH CLARITY.</div>
              <h1>
                Trade Smarter.<br />
                Grow Faster.<br />
                <span>Invest With Confidence.</span>
              </h1>
              <p>One premium workspace for live market research, account funding, exchange access and clear transaction tracking.</p>
              <div className="tp-actions">
                <Link href="/signup" className="tp-button tp-button-gold">Start Trading Now <span>→</span></Link>
                <Link href="/trade" className="tp-button tp-button-ghost"><span className="tp-play">▶</span> Explore Platform</Link>
              </div>
              <div className="tp-hero-proof">
                <span><b>✓</b> Protected Accounts</span>
                <span><b>◇</b> Admin-Reviewed Funding</span>
                <span><b>◷</b> Customer Care</span>
              </div>
            </div>

            <div className="tp-hero-panels">
              <div className="tp-market-card">
                <div className="tp-panel-heading">
                  <div><strong>Live Market Overview</strong><small>Indicative market watch</small></div>
                  <span className="tp-live"><i /> Live</span>
                </div>
                <div className="tp-tabs"><span className="active">Popular</span><span>Forex</span><span>Crypto</span><span>Indices</span></div>
                <div className="tp-market-list">
                  {marketRows.map((market) => (
                    <div className="tp-market-row" key={market.name}>
                      <span className={`tp-coin tp-coin-${market.tone}`}>{market.icon}</span>
                      <strong>{market.name}</strong>
                      <Sparkline path={market.path} tone={market.tone} />
                      <span className="tp-market-value">{market.value}</span>
                      <span className={`tp-change tp-change-${market.tone}`}>{market.change}</span>
                    </div>
                  ))}
                </div>
              </div>

              <form action="/signup" className="tp-account-card">
                <div>
                  <strong>Create Your Account</strong>
                  <small>Get started in just a few minutes.</small>
                </div>
                <div className="tp-account-form">
                  <input name="email" type="email" placeholder="Enter your email address" aria-label="Email address" />
                  <button type="submit">Get Started</button>
                </div>
                <p><span>No hidden navigation</span><span>Clear account records</span><span>Protected access</span></p>
              </form>
            </div>
          </div>
        </section>

        <div className="tp-feature-wrap">
          <div className="tp-shell tp-feature-grid">
            {features.map((feature) => (
              <article className="tp-feature" key={feature.title}>
                <span className="tp-feature-icon">{feature.icon}</span>
                <div><h2>{feature.title}</h2><p>{feature.text}</p></div>
              </article>
            ))}
          </div>
        </div>

        <div className="tp-ticker">
          <TradingViewWidget title="Live market ticker" script="ticker-tape" config={tickerConfig} />
        </div>

        <section className="tp-section tp-stats-section" aria-label="Trustpoint platform facts">
          <div className="tp-shell tp-stats">
            {stats.map((stat) => (
              <div className="tp-stat" key={stat.label}>
                <span>{stat.icon}</span><div><strong>{stat.value}</strong><small>{stat.label}</small></div>
              </div>
            ))}
          </div>
        </section>

        <section id="about" className="tp-section tp-platform-section">
          <div className="tp-shell tp-platform-grid">
            <div className="tp-section-copy">
              <span className="tp-kicker">WHY CHOOSE TRUSTPOINT?</span>
              <h2>Built For Traders.<br />Designed For Clarity.</h2>
              <ul className="tp-check-list">
                <li><span>✓</span> Multi-market research in one workspace</li>
                <li><span>✓</span> Responsive desktop and mobile dashboard</li>
                <li><span>✓</span> Clear deposit and withdrawal tracking</li>
                <li><span>✓</span> Admin-managed funding information</li>
                <li><span>✓</span> Telegram and email customer care</li>
              </ul>
              <Link href="/signup" className="tp-text-button">Open Your Account <span>→</span></Link>
            </div>

            <div className="tp-terminal">
              <div className="tp-terminal-top">
                <div className="tp-terminal-brand"><span>TP</span> TRUSTPOINT TERMINAL</div>
                <div className="tp-terminal-pills"><i /><i /><i /></div>
              </div>
              <div className="tp-chart"><TradingViewWidget title="Trustpoint market chart" script="advanced-chart" config={chartConfig} /></div>
              <div className="tp-terminal-stats">
                <div><small>Watchlist</small><strong>BTC/USD</strong></div>
                <div><small>Market data</small><strong className="green">Live</strong></div>
                <div><small>Account view</small><strong>Protected</strong></div>
                <div><small>Support</small><strong>Available</strong></div>
              </div>
            </div>

            <aside className="tp-quote-card">
              <span className="tp-quote-mark">“</span>
              <p>Market tools, account activity and customer care—organized in one focused experience.</p>
              <strong>TRUSTPOINT</strong>
              <small>Trade with confidence</small>
              <div className="tp-stars">★★★★★</div>
            </aside>
          </div>
        </section>

        <section id="copy-trading" className="tp-copy-section">
          <div className="tp-shell">
            <div className="tp-copy-title"><span>COPY TRADING</span> — CONNECT. FOLLOW. CONTROL.</div>
            <div className="tp-copy-steps">
              {[
                ["01", "Choose an Exchange", "Select a supported exchange connection."],
                ["02", "Link Securely", "Use restricted API credentials without withdrawals."],
                ["03", "Set Your Limits", "Control allocation and account exposure."],
                ["04", "Monitor Activity", "Keep every connected action in view."],
              ].map(([number, title, text]) => (
                <article key={number}><span>{number}</span><div><h3>{title}</h3><p>{text}</p></div></article>
              ))}
            </div>
          </div>
        </section>

        <section id="plans" className="tp-section tp-plans-markets">
          <div className="tp-shell tp-plans-market-grid">
            <div>
              <div className="tp-mini-heading"><span>INVESTMENT PLANS</span></div>
              <div className="tp-plan-grid">
                {plans.map((plan) => (
                  <article className={`tp-plan ${plan.featured ? "featured" : ""}`} key={plan.name}>
                    {plan.featured && <span className="tp-popular">MOST POPULAR</span>}
                    <h3>{plan.name}</h3>
                    <strong>{plan.amount}</strong>
                    <small>{plan.note}</small>
                    <ul>{plan.features.map((feature) => <li key={feature}><span>◆</span>{feature}</li>)}</ul>
                    <a href={PAYBIS_URL} target="_blank" rel="noopener noreferrer">Start Now</a>
                  </article>
                ))}
              </div>
            </div>

            <div id="markets">
              <div className="tp-mini-heading"><span>TRADE GLOBAL MARKETS</span></div>
              <div className="tp-market-tiles">
                {markets.map((market) => (
                  <article className={`tp-market-tile ${market.className}`} key={market.name}>
                    <div className="tp-market-art"><span>{market.symbol}</span><i /><i /><i /></div>
                    <h3>{market.name}</h3><p>{market.caption}</p>
                  </article>
                ))}
              </div>
              <Link href="/trade" className="tp-view-markets">View All Markets <span>→</span></Link>
            </div>
          </div>
        </section>

        <section id="funding" className="tp-section tp-funding-section">
          <div className="tp-shell">
            <div className="tp-section-head">
              <div><span className="tp-kicker">FLEXIBLE FUNDING</span><h2>Choose the method that fits.</h2></div>
              <p>Wallet details are managed by the Trustpoint administrator and displayed securely inside your account.</p>
            </div>
            <div className="tp-funding-grid">
              {fundingMethods.map(([symbol, name]) => (
                <article key={`${symbol}-${name}`}><span>{symbol}</span><div><strong>{name}</strong><small>Account funding</small></div></article>
              ))}
            </div>
          </div>
        </section>

        <section className="tp-section tp-converter-section">
          <div className="tp-shell tp-converter-grid">
            <div className="tp-section-copy">
              <span className="tp-kicker">BITCOIN CONVERTER</span>
              <h2>Check a live estimate before continuing.</h2>
              <p>Convert BTC or smaller Bitcoin units into USD, GBP or EUR using a current third-party market rate.</p>
              <div className="tp-converter-points"><span>Live indicative rate</span><span>BTC, mBTC, μBTC and sats</span><span>Continue securely on Paybis</span></div>
            </div>
            <BitcoinConverter />
          </div>
        </section>

        <section className="tp-section tp-insights-section">
          <div className="tp-shell tp-insights-grid">
            <div>
              <div className="tp-mini-heading left"><span>WHAT TRADERS VALUE</span></div>
              <div className="tp-value-cards">
                {[
                  ["Clear at every step", "See balances, funding requests and account activity without digging through clutter."],
                  ["Markets in one place", "Move from crypto to forex, stocks and indices in the same familiar workspace."],
                  ["Support within reach", "Use Telegram and email support whenever you need account guidance."],
                ].map(([title, text]) => (
                  <article key={title}><span>“</span><p>{text}</p><div><strong>{title}</strong><small>Trustpoint experience</small></div></article>
                ))}
              </div>
            </div>
            <div>
              <div className="tp-mini-heading left"><span>PLATFORM HIGHLIGHTS</span></div>
              <div className="tp-update-list">
                {[
                  ["LIVE", "Third-party market widgets", "Follow the instruments that matter from a responsive research view."],
                  ["SAFE", "Protected account sessions", "Secure access and clear authentication flows across the platform."],
                  ["CLEAR", "Visible transaction history", "Track the current status of every submitted deposit and withdrawal."],
                ].map(([tag, title, text]) => (
                  <article key={tag}><span>{tag}</span><div><strong>{title}</strong><p>{text}</p></div><b>→</b></article>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section id="support" className="tp-section tp-faq-section">
          <div className="tp-shell tp-faq-grid">
            <div className="tp-section-copy"><span className="tp-kicker">HELP CENTRE</span><h2>Know how the platform works.</h2><p>Clear answers before you fund, trade or request a withdrawal.</p></div>
            <div className="tp-faq-list">
              {faqs.map((faq) => (
                <details key={faq.question}><summary><span>{faq.question}</span><b>+</b></summary><p>{faq.answer}</p></details>
              ))}
            </div>
          </div>
        </section>

        <section className="tp-final-cta">
          <div className="tp-shell tp-final-inner">
            <div><span className="tp-kicker">YOUR NEXT MOVE STARTS HERE</span><h2>Ready to take your trading to the next level?</h2><p>Join Trustpoint and keep markets, account funding and activity in one polished workspace.</p></div>
            <Link href="/signup" className="tp-button tp-button-gold">Start Trading Now <span>→</span></Link>
            <div className="tp-cta-points"><span><b>⚡</b> Quick setup</span><span><b>◇</b> Protected access</span><span><b>▣</b> Trade anywhere</span></div>
            <div className="tp-rocket" aria-hidden="true"><span>➤</span><i /></div>
          </div>
        </section>
      </main>

      <footer id="contact" className="tp-footer">
        <div className="tp-shell tp-footer-grid">
          <div className="tp-footer-brand"><strong>TRUSTPOINT</strong><p>Premium market research, account funding and activity tracking in one responsive platform.</p><div><span>f</span><span>𝕏</span><span>in</span><span>◎</span></div></div>
          <div><h3>MARKETS</h3><a href="#markets">Forex</a><a href="#markets">Crypto</a><a href="#markets">Commodities</a><a href="#markets">Indices</a><a href="#markets">Stocks</a></div>
          <div><h3>PLATFORM</h3><Link href="#copy-trading">Copy Trading</Link><Link href="/trade">Trading Platform</Link><Link href="/dashboard">Account Dashboard</Link><Link href="/deposit">Deposit</Link><Link href="/withdraw">Withdraw</Link></div>
          <div><h3>RESOURCES</h3><a href="#support">Help Centre</a><a href="#support">FAQs</a><a href="#funding">Funding Methods</a><a href="#about">About Trustpoint</a></div>
          <div><h3>CONTACT</h3><a href="mailto:support@trustpointfx.com">support@trustpointfx.com</a><a href="#support">Telegram Support</a><span>Customer care available</span><b>24/7 Platform Access</b></div>
        </div>
        <div className="tp-shell tp-footer-bottom"><span>© 2026 TRUSTPOINT. All rights reserved.</span><div><a href="#support">Privacy Policy</a><a href="#support">Terms of Service</a><a href="#support">Risk Disclaimer</a></div></div>
      </footer>
    </div>
  );
}
