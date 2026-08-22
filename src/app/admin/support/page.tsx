"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";

type Message = {
  id: string;
  sender: string;
  content: string;
  createdAt: string;
};

type Ticket = {
  id: string;
  subject: string | null;
  status: string;
  priority: string;
  updatedAt: string;
  user: {
    id: string;
    fullName: string;
    username: string | null;
    email: string;
  };
  messages: Message[];
};

export default function AdminSupportPage() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [reply, setReply] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const loadTickets = async () => {
    try {
      const response = await fetch("/api/admin/support/tickets", { cache: "no-store" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not load support messages.");
      const next: Ticket[] = data.tickets || [];
      setTickets(next);
      setSelectedId((current) => {
        if (current && next.some((ticket) => ticket.id === current)) return current;
        return next[0]?.id || "";
      });
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load support messages.");
    }
  };

  useEffect(() => {
    void loadTickets();
    const timer = window.setInterval(() => void loadTickets(), 4000);
    return () => window.clearInterval(timer);
  }, []);

  const selected = useMemo(
    () => tickets.find((ticket) => ticket.id === selectedId) || null,
    [tickets, selectedId]
  );

  const sendReply = async (event: FormEvent) => {
    event.preventDefault();
    if (!selected || !reply.trim() || sending) return;

    setSending(true);
    setError("");
    try {
      const response = await fetch("/api/admin/support/tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ticketId: selected.id, message: reply.trim() }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "Could not send reply.");
      setReply("");
      await loadTickets();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send reply.");
    } finally {
      setSending(false);
    }
  };

  const resolveTicket = async () => {
    if (!selected) return;
    setError("");
    try {
      const response = await fetch("/api/admin/support/tickets", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ticketId: selected.id, status: "resolved" }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "Could not resolve ticket.");
      await loadTickets();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not resolve ticket.");
    }
  };

  return (
    <AdminShell>
      <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-xl font-semibold">Customer Care</h1>
          <p className="mt-1 text-sm text-slate-500">Messages sent from the TrustPoint website appear here in real time.</p>
        </div>
        <div className="rounded-full bg-emerald-500/10 px-3 py-1.5 text-xs font-medium text-emerald-400">
          {tickets.length} active conversation{tickets.length === 1 ? "" : "s"}
        </div>
      </div>

      {error && <div className="mb-4 rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-sm text-red-400">{error}</div>}

      <div className="grid min-h-[620px] overflow-hidden rounded-xl border border-slate-800 bg-[#111827] lg:grid-cols-[320px_1fr]">
        <aside className="border-b border-slate-800 lg:border-b-0 lg:border-r">
          <div className="border-b border-slate-800 px-4 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">Inbox</div>
          <div className="max-h-[620px] overflow-y-auto">
            {tickets.length === 0 && <p className="p-5 text-sm text-slate-500">No active customer messages right now.</p>}
            {tickets.map((ticket) => {
              const last = ticket.messages[ticket.messages.length - 1];
              const active = ticket.id === selectedId;
              return (
                <button
                  key={ticket.id}
                  onClick={() => setSelectedId(ticket.id)}
                  className={`block w-full border-b border-slate-800/70 px-4 py-3 text-left transition ${active ? "bg-blue-600/10" : "hover:bg-slate-800/50"}`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <p className={`truncate text-sm font-medium ${active ? "text-blue-400" : "text-slate-200"}`}>{ticket.user.fullName}</p>
                    <span className="shrink-0 text-[10px] uppercase text-slate-600">{ticket.status}</span>
                  </div>
                  <p className="mt-0.5 truncate text-xs text-slate-500">{ticket.user.email}</p>
                  <p className="mt-2 truncate text-xs text-slate-400">{last?.content || ticket.subject || "New conversation"}</p>
                </button>
              );
            })}
          </div>
        </aside>

        <section className="flex min-h-[620px] flex-col">
          {!selected ? (
            <div className="flex flex-1 items-center justify-center p-8 text-center text-sm text-slate-500">Select a conversation to start replying.</div>
          ) : (
            <>
              <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 px-5 py-3.5">
                <div>
                  <p className="font-medium text-slate-100">{selected.user.fullName}</p>
                  <p className="text-xs text-slate-500">{selected.user.username ? `@${selected.user.username} · ` : ""}{selected.user.email}</p>
                </div>
                <button onClick={resolveTicket} className="rounded-lg border border-emerald-500/30 px-3 py-1.5 text-xs font-medium text-emerald-400 hover:bg-emerald-500/10">Mark resolved</button>
              </header>

              <div className="flex-1 space-y-3 overflow-y-auto bg-[#0b0e11] p-5">
                {selected.messages.map((message) => {
                  const customer = message.sender === "user";
                  return (
                    <div key={message.id} className={`max-w-[80%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${customer ? "rounded-bl-md border border-slate-800 bg-[#111827] text-slate-200" : "ml-auto rounded-br-md bg-blue-600 text-white"}`}>
                      <p className={`mb-1 text-[10px] font-semibold uppercase tracking-wide ${customer ? "text-slate-500" : "text-blue-100"}`}>{customer ? selected.user.fullName : "Customer care"}</p>
                      {message.content}
                    </div>
                  );
                })}
              </div>

              <form onSubmit={sendReply} className="flex gap-2 border-t border-slate-800 p-4">
                <input
                  value={reply}
                  onChange={(event) => setReply(event.target.value)}
                  maxLength={2000}
                  placeholder="Reply to customer…"
                  className="min-w-0 flex-1 rounded-xl border border-slate-700 bg-[#0b0e11] px-3.5 py-2.5 text-sm outline-none focus:border-blue-500"
                />
                <button disabled={sending || !reply.trim()} className="rounded-xl bg-blue-600 px-4 text-sm font-medium text-white hover:bg-blue-500 disabled:opacity-50">{sending ? "Sending…" : "Send"}</button>
              </form>
            </>
          )}
        </section>
      </div>
    </AdminShell>
  );
}
