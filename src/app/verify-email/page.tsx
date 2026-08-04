"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Logo } from "@/components/Logo";

function VerifyEmailForm() {
  const params = useSearchParams();
  const router = useRouter();
  const email = params.get("email") || "";
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [seconds, setSeconds] = useState(60);

  useEffect(() => {
    if (seconds <= 0) return;
    const timer = window.setInterval(() => setSeconds((value) => Math.max(0, value - 1)), 1000);
    return () => window.clearInterval(timer);
  }, [seconds]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");

    const res = await fetch("/api/auth/verify-email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, code }),
    });
    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      setError(data.error || "Verification failed");
      setLoading(false);
      return;
    }

    router.push("/dashboard");
    router.refresh();
  }

  async function resend() {
    if (!email || seconds > 0 || resending) return;
    setResending(true);
    setError("");
    setMessage("");

    const res = await fetch("/api/auth/resend-verification", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      setError(data.error || "Could not resend code");
      if (data.retryAfter) setSeconds(Number(data.retryAfter));
    } else {
      setMessage("A new verification code has been sent.");
      setSeconds(60);
    }
    setResending(false);
  }

  return (
    <div className="w-full max-w-md">
      <div className="flex justify-center mb-8">
        <Link href="/"><Logo /></Link>
      </div>
      <div className="bg-card border border-card-border rounded-2xl p-8 shadow-xl shadow-black/5">
        <h1 className="text-2xl font-semibold text-center">Verify your email</h1>
        <p className="text-sm text-muted text-center mt-2 mb-6">
          Enter the 6-digit code sent to <strong>{email}</strong>.
        </p>
        {error && <div className="mb-4 text-sm text-red-500 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">{error}</div>}
        {message && <div className="mb-4 text-sm text-green-600 bg-green-500/10 border border-green-500/20 rounded-lg px-3 py-2">{message}</div>}
        <form onSubmit={submit} className="space-y-4">
          <input
            required
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            className="w-full bg-background border border-card-border rounded-xl px-4 py-4 text-center text-3xl tracking-[0.45em] outline-none focus:border-accent"
          />
          <button disabled={loading || code.length !== 6} className="w-full bg-accent hover:bg-accent-hover disabled:opacity-60 text-white font-medium py-3 rounded-xl">
            {loading ? "Verifying…" : "Verify email"}
          </button>
        </form>
        <div className="text-xs text-muted text-center mt-5 space-y-2">
          <p>The code expires after 10 minutes.</p>
          <button type="button" onClick={resend} disabled={seconds > 0 || resending || !email} className="text-accent font-medium disabled:text-muted disabled:cursor-not-allowed">
            {resending ? "Sending…" : seconds > 0 ? `Resend code in ${seconds}s` : "Resend verification code"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12">
      <Suspense fallback={<div className="text-sm text-muted">Loading verification…</div>}>
        <VerifyEmailForm />
      </Suspense>
    </div>
  );
}
