"use client";

import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";

export default function VerifyPage() {
  const [code, setCode] = useState(["", "", "", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const [info, setInfo] = useState({ email: "", phone: "" });
  const inputs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    const raw = sessionStorage.getItem("tp_signup");
    if (raw) {
      const data = JSON.parse(raw);
      setInfo({ email: data.email || "", phone: data.phone || "" });
    }
  }, []);

  const handleChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return;
    const next = [...code];
    next[index] = value.slice(-1);
    setCode(next);
    if (value && index < 5) {
      inputs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === "Backspace" && !code[index] && index > 0) {
      inputs.current[index - 1]?.focus();
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const full = code.join("");
    if (full.length < 6) {
      alert("Please enter the 6-digit code");
      return;
    }
    setLoading(true);
    // Simulate verification success
    setTimeout(() => {
      window.location.href = "/username";
    }, 700);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-10 relative">
      <div className="absolute top-5 right-5">
        <ThemeToggle />
      </div>

      <div className="w-full max-w-md">
        <div className="flex justify-center mb-7">
          <Link href="/">
            <Logo />
          </Link>
        </div>

        <div className="bg-card border border-card-border rounded-2xl p-7 shadow-xl shadow-black/5 text-center">
          <div className="w-14 h-14 rounded-full bg-accent/10 text-accent flex items-center justify-center mx-auto mb-5">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            </svg>
          </div>

          <h1 className="text-2xl font-semibold mb-2">Verify your account</h1>
          <p className="text-muted text-sm mb-1">
            We sent a 6-digit code to
          </p>
          <p className="text-sm font-medium mb-6">
            {info.phone || info.email || "your phone / email"}
          </p>

          <form onSubmit={handleSubmit}>
            <div className="flex justify-center gap-2.5 mb-6">
              {code.map((digit, i) => (
                <input
                  key={i}
                  ref={(el) => { inputs.current[i] = el; }}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleChange(i, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(i, e)}
                  className="w-11 h-12 text-center text-lg font-semibold bg-background border border-card-border rounded-lg outline-none focus:border-accent focus:ring-1 focus:ring-accent transition"
                />
              ))}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-accent hover:bg-accent-hover disabled:opacity-60 text-white font-medium py-3 rounded-xl transition"
            >
              {loading ? "Verifying…" : "Verify & Continue"}
            </button>
          </form>

          <p className="text-sm text-muted mt-5">
            Didn’t receive the code?{" "}
            <button className="text-accent hover:underline">Resend</button>
          </p>
        </div>

        <p className="text-center text-xs text-muted mt-6">
          Code expires in 10 minutes
        </p>
      </div>
    </div>
  );
}
