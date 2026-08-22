"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Navbar } from "./Navbar";

type IconName = "dashboard" | "markets" | "copy" | "accounts" | "deposit" | "withdraw";

const navigation: Array<{ href: string; label: string; icon: IconName }> = [
  { href: "/dashboard", label: "Overview", icon: "dashboard" },
  { href: "/trade", label: "Markets", icon: "markets" },
  { href: "/copy-trading", label: "Copy", icon: "copy" },
  { href: "/wallet", label: "Wallet", icon: "accounts" },
  { href: "/deposit", label: "Deposit", icon: "deposit" },
  { href: "/withdraw", label: "Withdraw", icon: "withdraw" },
];

function NavIcon({ name }: { name: IconName }) {
  const paths: Record<IconName, React.ReactNode> = {
    dashboard: <><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></>,
    markets: <><path d="M3 3v18h18" /><path d="m7 15 4-4 3 3 6-7" /></>,
    copy: <><path d="M8 7h9a4 4 0 0 1 4 4v6" /><path d="m18 14 3 3 3-3" /><path d="M16 17H7a4 4 0 0 1-4-4V7" /><path d="M6 10 3 7 0 10" /></>,
    accounts: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M7 9h10M7 13h4M15 13h2" /></>,
    deposit: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M12 16V8m-3 3 3-3 3 3" /></>,
    withdraw: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M12 8v8m-3-3 3 3 3-3" /></>,
  };

  return (
    <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[name]}
    </svg>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-background">
      <Navbar variant="app" />
      <div className="mx-auto flex w-full max-w-[1600px]">
        <aside className="sticky top-14 hidden h-[calc(100vh-3.5rem)] w-60 shrink-0 flex-col border-r border-card-border bg-card/45 px-4 py-6 lg:flex">
          <div className="mb-6 rounded-2xl border border-card-border bg-card p-4">
            <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted">Account</p>
            <div className="mt-2 flex items-center gap-2 text-sm font-medium">
              <span className="h-2 w-2 rounded-full bg-success shadow-[0_0_0_4px_rgba(34,197,94,0.12)]" />
              Live account
            </div>
          </div>

          <p className="mb-2 px-3 text-[11px] font-medium uppercase tracking-[0.16em] text-muted">Workspace</p>
          <nav className="space-y-1">
            {navigation.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                    active ? "bg-accent text-white shadow-sm" : "text-muted hover:bg-card hover:text-foreground"
                  }`}
                >
                  <NavIcon name={item.icon} />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="mt-auto rounded-2xl bg-gradient-to-br from-accent/15 to-violet-500/10 p-4">
            <p className="text-sm font-medium">Wallet connections</p>
            <p className="mt-1 text-xs leading-relaxed text-muted">Connect a normal crypto wallet without API keys. Exchange API connections remain available as an advanced option.</p>
            <Link href="/wallet" className="mt-3 inline-flex text-xs font-semibold text-accent hover:underline">Connect wallet →</Link>
          </div>
        </aside>

        <div className="min-w-0 flex-1 pb-20 lg:pb-0">{children}</div>
      </div>

      <nav className="fixed inset-x-2 bottom-2 z-50 grid grid-cols-6 rounded-2xl border border-card-border bg-card/95 p-1.5 shadow-2xl backdrop-blur lg:hidden">
        {navigation.map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center gap-1 rounded-xl px-1 py-2 text-[9px] font-medium ${active ? "bg-accent/10 text-accent" : "text-muted"}`}
            >
              <NavIcon name={item.icon} />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
