"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { LocationConsent } from "@/components/LocationConsent";
import {
  isLocationDeniedError,
  markLocationGranted,
  requestPreciseLocation,
  type DeviceLocation,
} from "@/lib/location-client";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [needsVerification, setNeedsVerification] = useState(false);
  const [askLocation, setAskLocation] = useState(false);
  const [locBusy, setLocBusy] = useState(false);
  const [locError, setLocError] = useState("");

  async function loginWithLocation(location: DeviceLocation) {
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password, location }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(data.error || "Invalid email or password");
      setNeedsVerification(Boolean(data.needsVerification));
      setAskLocation(false);
      setLoading(false);
      return;
    }
    markLocationGranted();
    router.push("/dashboard");
    router.refresh();
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setNeedsVerification(false);
    setLocError("");
    setAskLocation(true);
  }

  async function allowLocation() {
    setLocBusy(true);
    setLocError("");
    setLoading(true);
    try {
      const location = await requestPreciseLocation();
      await loginWithLocation(location);
    } catch (err) {
      if (isLocationDeniedError(err)) {
        router.replace("/access-denied");
        return;
      }
      setLocError("Could not read your precise location. Allow location to continue.");
      setLocBusy(false);
      setLoading(false);
    }
  }

  function denyLocation() {
    router.replace("/access-denied");
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-12 relative">
      <LocationConsent
        open={askLocation}
        busy={locBusy}
        error={locError}
        title="Allow location to log in"
        onAllow={allowLocation}
        onDeny={denyLocation}
      />
      <div className="absolute top-5 right-5"><ThemeToggle /></div>
      <div className="w-full max-w-md">
        <div className="flex justify-center mb-8"><Link href="/"><Logo /></Link></div>
        <div className="bg-card border border-card-border rounded-2xl p-8 shadow-xl shadow-black/5">
          <h1 className="text-2xl font-semibold text-center mb-1">Welcome back</h1>
          <p className="text-muted text-sm text-center mb-6">Log in to your TrustPoint account</p>
          {error && (
            <div className="mb-4 text-sm text-red-500 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
              {error}
              {needsVerification && (
                <div className="mt-2">
                  <Link href={`/verify-email?email=${encodeURIComponent(email.trim().toLowerCase())}`} className="font-medium underline">
                    Enter verification code
                  </Link>
                </div>
              )}
            </div>
          )}
          <form onSubmit={submit} className="space-y-4">
            <div>
              <label className="block text-xs text-muted mb-1.5">Email address</label>
              <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" className="w-full bg-background border border-card-border rounded-lg px-3.5 py-2.5 text-sm outline-none focus:border-accent" />
            </div>
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs text-muted">Password</label>
                <Link href="/forgot-password" className="text-xs text-accent hover:underline">Forgot password?</Link>
              </div>
              <input required type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" className="w-full bg-background border border-card-border rounded-lg px-3.5 py-2.5 text-sm outline-none focus:border-accent" />
            </div>
            <p className="text-[11px] leading-relaxed text-muted">Location access is required. You will be asked to allow precise location before signing in.</p>
            <button disabled={loading} className="w-full bg-accent hover:bg-accent-hover disabled:opacity-60 text-white font-medium py-3 rounded-xl">{loading ? "Signing in…" : "Log in"}</button>
          </form>
          <p className="text-center text-sm text-muted mt-6">Don't have an account? <Link href="/signup" className="text-accent hover:underline">Create account</Link></p>
        </div>
        <p className="text-center text-xs text-muted mt-6"><Link href="/admin/login" className="hover:text-foreground">Admin login</Link></p>
      </div>
    </div>
  );
}
