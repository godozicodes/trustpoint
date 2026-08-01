"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";

export default function SignupPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ fullName: "", email: "", phone: "", country: "", password: "", confirm: "" });

  const change = (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [e.target.name]: e.target.value });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (form.password !== form.confirm) return setError("Passwords do not match");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: form.fullName,
          email: form.email,
          phone: form.phone,
          country: form.country,
          password: form.password,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Could not create account");
        setLoading(false);
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Could not create account. Please try again.");
      setLoading(false);
    }
  }

  return <div className="min-h-screen flex flex-col items-center justify-center px-4 py-10 relative">
    <div className="absolute top-5 right-5"><ThemeToggle /></div>
    <div className="w-full max-w-md">
      <div className="flex justify-center mb-7"><Link href="/"><Logo /></Link></div>
      <div className="bg-card border border-card-border rounded-2xl p-7 shadow-xl shadow-black/5">
        <h1 className="text-2xl font-semibold text-center mb-1">Create your account</h1>
        <p className="text-muted text-sm text-center mb-6">Create your secure Trustpoint account.</p>
        {error && <div className="mb-4 text-sm text-red-500 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">{error}</div>}
        <form onSubmit={submit} className="space-y-3.5">
          {[
            ["fullName","Full name","text"], ["email","Email address","email"], ["phone","Phone number","tel"], ["country","Country","text"]
          ].map(([name,label,type]) => <div key={name}><label className="block text-xs text-muted mb-1.5">{label}</label><input required name={name} type={type} value={form[name as keyof typeof form]} onChange={change} className="w-full bg-background border border-card-border rounded-lg px-3.5 py-2.5 text-sm outline-none focus:border-accent" /></div>)}
          <div className="grid grid-cols-2 gap-3">
            <div><label className="block text-xs text-muted mb-1.5">Password</label><input required minLength={8} name="password" type="password" value={form.password} onChange={change} className="w-full bg-background border border-card-border rounded-lg px-3.5 py-2.5 text-sm outline-none focus:border-accent" /></div>
            <div><label className="block text-xs text-muted mb-1.5">Confirm password</label><input required name="confirm" type="password" value={form.confirm} onChange={change} className="w-full bg-background border border-card-border rounded-lg px-3.5 py-2.5 text-sm outline-none focus:border-accent" /></div>
          </div>
          <label className="flex items-start gap-2.5 text-xs text-muted"><input type="checkbox" required className="mt-1" />I agree to the Terms of Service and Privacy Policy.</label>
          <button disabled={loading} className="w-full bg-accent hover:bg-accent-hover disabled:opacity-60 text-white font-medium py-3 rounded-xl">{loading ? "Creating account…" : "Create account"}</button>
        </form>
        <p className="text-center text-sm text-muted mt-5">Already have an account? <Link href="/login" className="text-accent hover:underline">Log in</Link></p>
      </div>
    </div>
  </div>;
}
