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
            <Link href="/"><Logo /></Link>
            <nav className="hidden lg:flex items-center gap-1 text-sm">
              <Link href="/dashboard" className="px-3 py-1.5 rounded-md hover:bg-card-border/60 text-muted hover:text-foreground transition">Dashboard</Link>
              <Link href="/trade" className="px-3 py-1.5 rounded-md hover:bg-card-border/60 text-muted hover:text-foreground transition">Markets</Link>
              <Link href="/exchanges" className="px-3 py-1.5 rounded-md hover:bg-card-border/60 text-muted hover:text-foreground transition">Exchange Accounts</Link>
              <Link href="/deposit" className="px-3 py-1.5 rounded-md hover:bg-card-border/60 text-muted hover:text-foreground transition">Deposit</Link>
              <Link href="/withdraw" className="px-3 py-1.5 rounded-md hover:bg-card-border/60 text-muted hover:text-foreground transition">Withdraw</Link>
            </nav>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-4 text-sm mr-2">
              <div className="text-right">
                <div className="text-xs text-muted">TrustPoint wallet</div>
                <div className="font-mono font-medium text-success">${(user?.balance || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
              </div>
            </div>
            <ThemeToggle />
            <button onClick={logout} title="Log out of Trustpoint" aria-label="Log out of Trustpoint" className="w-8 h-8 rounded-full bg-accent/20 text-accent flex items-center justify-center text-sm font-semibold">{user?.fullName?.charAt(0).toUpperCase() || "T"}</button>
          </div>
        </div>
      </header>
    );
  }

  return (
    <header className="trust-marketing-nav h-16 border-b">
      <div className="h-full px-6 flex items-center justify-between mx-auto">
        <Link href="#home"><Logo /></Link>
        <nav className="hidden lg:flex items-center gap-8 text-xs">
          <Link href="#home">Home</Link>
          <Link href="#markets">Markets</Link>
          <Link href="#copy-trading">Copy Trading</Link>
          <Link href="#plans">Plans</Link>
          <Link href="#about">About</Link>
          <Link href="#contact">Contact</Link>
        </nav>
        <div className="flex items-center gap-3">
          <Link href="/login" className="text-xs">Log In</Link>
          <Link href="/signup" className="text-xs font-bold">Start Trading <span className="ml-2">→</span></Link>
        </div>
      </div>
    </header>
  );
}
