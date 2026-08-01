"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Logo } from "@/components/Logo";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setLoading(true); setError("");
    const res = await fetch("/api/auth/forgot-password", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email }) });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) { setError(data.error || "Could not send code"); setLoading(false); return; }
    router.push(`/reset-password?email=${encodeURIComponent(email.trim().toLowerCase())}`);
  }

  return <div className="min-h-screen flex items-center justify-center px-4 py-12"><div className="w-full max-w-md">
    <div className="flex justify-center mb-8"><Link href="/"><Logo /></Link></div>
    <div className="bg-card border border-card-border rounded-2xl p-8 shadow-xl shadow-black/5">
      <h1 className="text-2xl font-semibold text-center">Forgot password</h1>
      <p className="text-sm text-muted text-center mt-2 mb-6">We will email you a 6-digit reset code.</p>
      {error && <div className="mb-4 text-sm text-red-500 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">{error}</div>}
      <form onSubmit={submit} className="space-y-4">
        <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@email.com" className="w-full bg-background border border-card-border rounded-lg px-3.5 py-3 text-sm outline-none focus:border-accent" />
        <button disabled={loading} className="w-full bg-accent hover:bg-accent-hover disabled:opacity-60 text-white font-medium py-3 rounded-xl">{loading ? "Sending…" : "Send reset code"}</button>
      </form>
      <p className="text-center text-sm text-muted mt-5"><Link href="/login" className="text-accent hover:underline">Back to login</Link></p>
    </div>
  </div></div>;
}
