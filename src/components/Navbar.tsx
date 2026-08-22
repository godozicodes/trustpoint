"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";

export function Navbar({ variant = "marketing" }: { variant?: "marketing" | "app" }) {
  const router = useRouter();
  const [user, setUser] = useState<{ fullName: string; balance: number } | null>(null);

  useEffect(() => {
    if (variant !== "app") return;
    fetch("/api/auth/me")
      .then((res) => {
        if (!res.ok) throw new Error("unauthorized");
        return res.json();
      })
      .then((data) => setUser(data.user))
      .catch(() => router.replace("/login"));
  }, [router, variant]);

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.replace("/login");
    router.refresh();
  };

  if (variant === "app") {
    return (
      <header className="h-14 border-b border-card-border bg-card/80 backdrop-blur sticky top-0 z-50">
        <div className="h-full px-4 flex items-center justify-between max-w-[1600px] mx-auto">
          <div className="flex items-center gap-8">
            <Link href="/">
              <Logo />
            </Link>
            <nav className="hidden lg:flex items-center gap-1 text-sm">
              <Link href="/dashboard" className="px-3 py-1.5 rounded-md hover:bg-card-border/60 text-muted hover:text-foreground transition">
                Dashboard
              </Link>
              <Link href="/trade" className="px-3 py-1.5 rounded-md hover:bg-card-border/60 text-muted hover:text-foreground transition">
                Markets
              </Link>
              <Link href="/copy-trading" className="px-3 py-1.5 rounded-md hover:bg-card-border/60 text-muted hover:text-foreground transition">
                Copy Trading
              </Link>
              <Link href="/deposit" className="px-3 py-1.5 rounded-md hover:bg-card-border/60 text-muted hover:text-foreground transition">
                Deposit
              </Link>
              <Link href="/withdraw" className="px-3 py-1.5 rounded-md hover:bg-card-border/60 text-muted hover:text-foreground transition">
                Withdraw
              </Link>
            </nav>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-4 text-sm mr-2">
              <div className="text-right">
                <div className="text-xs text-muted">Available balance</div>
                <div className="font-mono font-medium text-success">
                  ${(user?.balance || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </div>
              </div>
            </div>
            <ThemeToggle />
            <button
              onClick={logout}
              title="Log out of Trustpoint"
              aria-label="Log out of Trustpoint"
              className="w-8 h-8 rounded-full bg-accent/20 text-accent flex items-center justify-center text-sm font-semibold"
            >
              {user?.fullName?.charAt(0).toUpperCase() || "T"}
            </button>
          </div>
        </div>
      </header>
    );
  }

  return (
    <header className="h-16 border-b border-card-border/60 bg-background/80 backdrop-blur sticky top-0 z-50">
      <div className="h-full px-6 flex items-center justify-between max-w-6xl mx-auto">
        <Link href="/">
          <Logo />
        </Link>
        <nav className="hidden md:flex items-center gap-8 text-sm text-muted">
          <Link href="#markets" className="hover:text-foreground transition">Markets</Link>
          <Link href="/copy-trading" className="hover:text-foreground transition">Copy Trading</Link>
          <Link href="#platform" className="hover:text-foreground transition">Platform</Link>
          <Link href="#funding" className="hover:text-foreground transition">Funding</Link>
          <Link href="#support" className="hover:text-foreground transition">Support</Link>
        </nav>
        <div className="flex items-center gap-3">
          <ThemeToggle />
          <Link
            href="/login"
            className="text-sm text-muted hover:text-foreground transition hidden sm:block"
          >
            Log in
          </Link>
          <Link
            href="/signup"
            className="text-sm font-medium bg-accent hover:bg-accent-hover text-white px-4 py-2 rounded-lg transition"
          >
            Create Account
          </Link>
        </div>
      </div>
    </header>
  );
}
