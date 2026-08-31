"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { clearLocationGranted } from "@/lib/location-client";

export default function AccessDeniedPage() {
  useEffect(() => {
    clearLocationGranted();
    fetch("/api/auth/logout", { method: "POST" }).catch(() => undefined);
  }, []);

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center px-4 py-12">
      <div className="absolute top-5 right-5">
        <ThemeToggle />
      </div>
      <div className="w-full max-w-md">
        <div className="mb-8 flex justify-center">
          <Link href="/">
            <Logo />
          </Link>
        </div>
        <div className="rounded-2xl border border-red-500/20 bg-card p-8 shadow-xl shadow-black/5">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-red-500/20 bg-red-500/10 text-red-500">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <circle cx="12" cy="12" r="9" />
              <path d="M8 8l8 8M16 8l-8 8" />
            </svg>
          </div>
          <h1 className="text-2xl font-semibold">Access terminated</h1>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            Precise location is required to use TrustPoint. Because location was not allowed, this session has been closed and access to the account workspace is blocked.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            You can try again only if you allow location when prompted.
          </p>
          <Link href="/login" className="mt-6 block w-full rounded-xl bg-accent py-3 text-center text-sm font-semibold text-white hover:bg-accent-hover">
            Return to login
          </Link>
        </div>
      </div>
    </div>
  );
}
