"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

const nav = [
  { href: "/admin", label: "Dashboard", exact: true },
  { href: "/admin/users", label: "Users" },
  { href: "/admin/locations", label: "Locations" },
  { href: "/admin/deposits", label: "Deposits" },
  { href: "/admin/deposit-methods", label: "Deposit Methods" },
  { href: "/admin/withdrawals", label: "Withdrawals" },
  { href: "/admin/exchanges", label: "Exchange Accounts" },
  { href: "/admin/support", label: "Support" },
  { href: "/admin/settings", label: "Settings" },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [admin, setAdmin] = useState<{ name: string; email: string; role: string } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/me")
      .then((r) => {
        if (!r.ok) throw new Error("unauth");
        return r.json();
      })
      .then((d) => {
        setAdmin(d);
        setLoading(false);
      })
      .catch(() => {
        window.location.replace("/admin/login");
      });
  }, [router]);

  const logout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    router.replace("/admin/login");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0b0e11] flex items-center justify-center text-slate-400">
        Loading admin…
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0b0e11] text-slate-100 flex">
      <aside className="w-56 border-r border-slate-800 bg-[#111827] flex flex-col shrink-0">
        <div className="px-4 py-5 border-b border-slate-800">
          <div className="font-semibold text-lg tracking-tight">Trustpoint</div>
          <div className="text-xs text-slate-500 mt-0.5">Admin Panel</div>
        </div>
        <nav className="flex-1 py-3 px-2 space-y-0.5">
          {nav.map((item) => {
            const active = item.exact
              ? pathname === item.href
              : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`block px-3 py-2 rounded-lg text-sm transition ${
                  active
                    ? "bg-blue-600/20 text-blue-400"
                    : "text-slate-400 hover:bg-slate-800 hover:text-slate-200"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="p-3 border-t border-slate-800">
          <div className="text-xs text-slate-500 truncate">{admin?.email}</div>
          <div className="text-xs text-slate-600 mb-2">{admin?.role}</div>
          <button
            onClick={logout}
            className="w-full text-left text-sm text-slate-400 hover:text-red-400 px-2 py-1.5 rounded transition"
          >
            Log out
          </button>
        </div>
      </aside>
      <main className="flex-1 overflow-auto">
        <div className="p-6 max-w-6xl">{children}</div>
      </main>
    </div>
  );
}
