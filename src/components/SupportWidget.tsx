"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";

type SupportConfig = {
  enabled: boolean;
  welcomeMessage: string;
  supportEmail: string;
  supportTelegram: string;
};

type ChatMessage = {
  id: string;
  sender: string;
  content: string;
  createdAt: string;
};

const quickHelp = ["Deposit help", "Withdrawal help", "Account help", "Talk to customer care"];

export function SupportWidget() {
  const [open, setOpen] = useState(false);
  const [config, setConfig] = useState<SupportConfig | null>(null);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/support/config", { cache: "no-store" })
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => {
        if (data) setConfig(data);
      })
      .catch(() => null);

    const openSupport = () => setOpen(true);
    window.addEventListener("trustpoint:open-support", openSupport);
    return () => window.removeEventListener("trustpoint:open-support", openSupport);
  }, []);

  const loadThread = async () => {
    try {
      const response = await fetch("/api/support/tickets", { cache: "no-store" });
      if (response.status === 401) {
        setAuthenticated(false);
        setMessages([]);
        return;
      }
      if (!response.ok) return;
      const data = await response.json();
      setAuthenticated(true);
      setMessages(data.ticket?.messages || []);
    } catch {
      // Keep the widget usable even if polling briefly fails.
    }
  };

  useEffect(() => {
    if (!open) return;
    void loadThread();
    const timer = window.setInterval(() => void loadThread(), 4000);
    return () => window.clearInterval(timer);
  }, [open]);

  const telegramUrl = useMemo(() => {
    const value = config?.supportTelegram.trim() || "";
    if (!value) return "";
    if (/^https:\/\/t\.me\/[A-Za-z0-9_/?=&-]+$/i.test(value)) return value;
    const username = value.replace(/^@/, "").replace(/^t\.me\//i, "");
    return /^[A-Za-z0-9_]{5,32}$/.test(username) ? `https://t.me/${username}` : "";
  }, [config?.supportTelegram]);

  const sendMessage = async (textOverride?: string) => {
    const text = (textOverride ?? input).trim();
    if (!text || sending) return;

    setSending(true);
    setError("");
    try {
      const response = await fetch("/api/support/tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text }),
      });
      const data = await response.json().catch(() => ({}));

      if (response.status === 401) {
        setAuthenticated(false);
        setError("Sign in to message customer care directly.");
        return;
      }
      if (!response.ok) throw new Error(data.error || "Could not send your message.");

      setAuthenticated(true);
      setMessages(data.ticket?.messages || []);
      setInput("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send your message.");
    } finally {
      setSending(false);
    }
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    void sendMessage();
  };

  if (config && !config.enabled) return null;

  return (
    <div className="fixed bottom-24 right-4 z-[80] lg:bottom-6">
      {open && (
        <section className="mb-3 flex h-[540px] max-h-[72vh] w-[calc(100vw-2rem)] max-w-sm flex-col overflow-hidden rounded-2xl border border-card-border bg-card shadow-2xl">
          <header className="flex items-center justify-between bg-gradient-to-r from-accent to-blue-700 px-4 py-3.5 text-white">
            <div>
              <p className="text-sm font-semibold">Trustpoint Customer Care</p>
              <p className="mt-0.5 text-[11px] text-blue-100">Messages go directly to the support desk</p>
            </div>
            <button onClick={() => setOpen(false)} aria-label="Close customer care" className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-xl hover:bg-white/20">×</button>
          </header>

          <div className="flex-1 space-y-3 overflow-y-auto bg-background/50 p-4">
            <div className="max-w-[88%] rounded-2xl rounded-bl-md border border-card-border bg-card px-3.5 py-2.5 text-sm leading-relaxed">
              {config?.welcomeMessage || "Hi! How can Trustpoint customer care help?"}
            </div>

            {authenticated === false && (
              <div className="rounded-xl border border-amber-500/20 bg-amber-500/10 px-3 py-2.5 text-xs leading-relaxed text-amber-700 dark:text-amber-300">
                Sign in to your Trustpoint account to chat with customer care here. You can also use Telegram or email below.
              </div>
            )}

            {messages.map((message) => {
              const mine = message.sender === "user";
              return (
                <div key={message.id} className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${mine ? "ml-auto rounded-br-md bg-accent text-white" : "rounded-bl-md border border-card-border bg-card"}`}>
                  {!mine && message.sender === "agent" && <p className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-accent">Customer care</p>}
                  {message.content}
                </div>
              );
            })}

            {authenticated !== false && (
              <div className="flex flex-wrap gap-2 pt-1">
                {quickHelp.map((label) => (
                  <button key={label} disabled={sending} onClick={() => void sendMessage(label)} className="rounded-full border border-card-border bg-card px-3 py-1.5 text-[11px] text-muted hover:border-accent/40 hover:text-accent disabled:opacity-50">{label}</button>
                ))}
              </div>
            )}
          </div>

          <div className="border-t border-card-border bg-card p-3">
            <div className="mb-2 flex gap-2">
              {telegramUrl && <a href={telegramUrl} target="_blank" rel="noreferrer" className="flex-1 rounded-lg bg-[#229ED9] px-3 py-2 text-center text-xs font-semibold text-white">Telegram</a>}
              {config?.supportEmail && <a href={`mailto:${config.supportEmail}`} className="flex-1 rounded-lg border border-card-border px-3 py-2 text-center text-xs font-semibold hover:border-accent/40">Email</a>}
            </div>
            {error && <p className="mb-2 text-xs text-red-500">{error}</p>}
            {authenticated !== false && (
              <form onSubmit={submit} className="flex gap-2">
                <input value={input} onChange={(event) => setInput(event.target.value)} maxLength={2000} placeholder="Message customer care…" className="min-w-0 flex-1 rounded-xl border border-card-border bg-background px-3 py-2.5 text-sm outline-none focus:border-accent" />
                <button disabled={sending || !input.trim()} className="rounded-xl bg-accent px-3.5 text-sm font-semibold text-white hover:bg-accent-hover disabled:opacity-50" aria-label="Send message">{sending ? "…" : "Send"}</button>
              </form>
            )}
          </div>
        </section>
      )}

      <button onClick={() => setOpen((value) => !value)} aria-label="Open customer care" className="ml-auto flex h-14 items-center gap-2 rounded-full bg-accent px-4 text-sm font-semibold text-white shadow-xl transition hover:-translate-y-0.5 hover:bg-accent-hover">
        <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4z" /><path d="M8 9h8M8 13h5" /></svg>
        <span className="hidden sm:inline">Customer care</span>
      </button>
    </div>
  );
}
