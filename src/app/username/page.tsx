"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";

export default function UsernamePage() {
  const [username, setUsername] = useState("");
  const [loading, setLoading] = useState(false);
  const [fullName, setFullName] = useState("");

  useEffect(() => {
    const raw = sessionStorage.getItem("tp_signup");
    if (raw) {
      const data = JSON.parse(raw);
      setFullName(data.fullName || "");
      // Suggest a username from full name
      if (data.fullName) {
        const suggested = data.fullName
          .toLowerCase()
          .replace(/[^a-z0-9]/g, "")
          .slice(0, 12);
        setUsername(suggested);
      }
    }
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (username.length < 3) {
      alert("Username must be at least 3 characters");
      return;
    }
    setLoading(true);
    // Simulate account creation complete
    setTimeout(() => {
      sessionStorage.setItem("tp_username", username);
      window.location.href = "/dashboard";
    }, 800);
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

        <div className="bg-card border border-card-border rounded-2xl p-7 shadow-xl shadow-black/5">
          <h1 className="text-2xl font-semibold text-center mb-1">Choose your username</h1>
          <p className="text-muted text-sm text-center mb-6">
            This is how other traders will see you on Trustpoint.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs text-muted mb-1.5">Username</label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted text-sm">@</span>
                <input
                  required
                  value={username}
                  onChange={(e) =>
                    setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ""))
                  }
                  type="text"
                  placeholder="yourname"
                  minLength={3}
                  maxLength={20}
                  className="w-full bg-background border border-card-border rounded-lg pl-8 pr-3.5 py-2.5 text-sm outline-none focus:border-accent focus:ring-1 focus:ring-accent transition"
                />
              </div>
              <p className="text-xs text-muted mt-1.5">
                3–20 characters. Letters, numbers and underscore only.
              </p>
            </div>

            {fullName && (
              <p className="text-sm text-muted">
                Welcome, <span className="text-foreground font-medium">{fullName}</span>
              </p>
            )}

            <button
              type="submit"
              disabled={loading || username.length < 3}
              className="w-full bg-accent hover:bg-accent-hover disabled:opacity-60 text-white font-medium py-3 rounded-xl transition"
            >
              {loading ? "Creating your account…" : "Finish & Start Trading"}
            </button>
          </form>
        </div>

        <p className="text-center text-xs text-muted mt-6">
          You can change your username later in Settings
        </p>
      </div>
    </div>
  );
}
