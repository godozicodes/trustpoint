"use client";

import Link from "next/link";
import { Suspense, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Logo } from "@/components/Logo";

function ResetPasswordForm() {
  const params = useSearchParams();
  const router = useRouter();
  const email = params.get("email") || "";
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (password !== confirm) {
      setError("Passwords do not match");
      return;
    }

    setLoading(true);
    const res = await fetch("/api/auth/reset-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, code, password }),
    });
    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      setError(data.error || "Could not reset password");
      setLoading(false);
      return;
    }

    router.push("/login");
  }

  return (
    <div className="w-full max-w-md">
      <div className="flex justify-center mb-8">
        <Link href="/"><Logo /></Link>
      </div>
      <div className="bg-card border border-card-border rounded-2xl p-8 shadow-xl shadow-black/5">
        <h1 className="text-2xl font-semibold text-center">Reset password</h1>
        <p className="text-sm text-muted text-center mt-2 mb-6">
          Enter the code sent to <strong>{email}</strong>.
        </p>
        {error && (
          <div className="mb-4 text-sm text-red-500 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
            {error}
          </div>
        )}
        <form onSubmit={submit} className="space-y-4">
          <input
            required
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
            inputMode="numeric"
            maxLength={6}
            placeholder="6-digit code"
            className="w-full bg-background border border-card-border rounded-lg px-3.5 py-3 text-center text-xl tracking-[0.3em] outline-none focus:border-accent"
          />
          <input
            required
            minLength={8}
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="New password"
            className="w-full bg-background border border-card-border rounded-lg px-3.5 py-3 text-sm outline-none focus:border-accent"
          />
          <input
            required
            minLength={8}
            type="password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            placeholder="Confirm new password"
            className="w-full bg-background border border-card-border rounded-lg px-3.5 py-3 text-sm outline-none focus:border-accent"
          />
          <button
            disabled={loading}
            className="w-full bg-accent hover:bg-accent-hover disabled:opacity-60 text-white font-medium py-3 rounded-xl"
          >
            {loading ? "Resetting…" : "Reset password"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12">
      <Suspense fallback={<div className="text-sm text-muted">Loading reset form…</div>}>
        <ResetPasswordForm />
      </Suspense>
    </div>
  );
}
