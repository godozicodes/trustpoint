"use client";

import { FormEvent, useEffect, useMemo, useRef, useState } from "react";

type SupportConfig = {
  enabled: boolean;
  welcomeMessage: string;
  supportEmail: string;
  supportTelegram: string;
};

type Message = { id: number; sender: "assistant" | "user"; text: string };

const quickHelp = ["Deposit help", "Withdrawal help", "Account help", "Talk to customer care"];

function getAutomatedReply(message: string) {
  const value = message.toLowerCase();
  if (value.includes("paypal")) return "For a PayPal deposit, customer care must provide the current payment instructions. Use the Telegram or email option below.";
  if (value.includes("deposit")) return "Open Deposit, choose an enabled method, copy the displayed address, and submit your amount plus transaction reference. Never send funds when an address is not configured.";
  if (value.includes("withdraw")) return "Open Withdraw, choose a method, enter the amount and destination, then submit the request. You can follow its review status in your withdrawal history.";
  if (value.includes("login") || value.includes("account") || value.includes("password")) return "For account access, confirm you are using the email entered during signup. If you still cannot sign in, contact customer care below.";
  if (value.includes("human") || value.includes("agent") || value.includes("customer care") || value.includes("support")) return "Choose Telegram or email below to continue with a customer-care worker.";
  return "I can help with deposits, withdrawals and account access. For anything else, choose a customer-care contact below.";
}

export function SupportWidget() {
  const [open, setOpen] = useState(false);
  const [config, setConfig] = useState<SupportConfig | null>(null);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const messageIdRef = useRef(2);

  useEffect(() => {
    fetch("/api/support/config", { cache: "no-store" })
      .then((response) => response.ok ? response.json() : null)
      .then((data) => {
        if (!data) return;
        setConfig(data);
        setMessages([{ id: 1, sender: "assistant", text: data.welcomeMessage }]);
      })
      .catch(() => null);

    const openSupport = () => setOpen(true);
    window.addEventListener("trustpoint:open-support", openSupport);
    return () => window.removeEventListener("trustpoint:open-support", openSupport);
  }, []);

  const telegramUrl = useMemo(() => {
    const value = config?.supportTelegram.trim() || "";
    if (!value) return "";
    if (/^https:\/\/t\.me\/[A-Za-z0-9_/?=&-]+$/i.test(value)) return value;
    const username = value.replace(/^@/, "").replace(/^t\.me\//i, "");
    return /^[A-Za-z0-9_]{5,32}$/.test(username) ? `https://t.me/${username}` : "";
  }, [config?.supportTelegram]);

  const send = (event: FormEvent, preset?: string) => {
    event.preventDefault();
    const text = (preset || input).trim();
    if (!text) return;
    const stamp = messageIdRef.current;
    messageIdRef.current += 2;
    setMessages((current) => [...current, { id: stamp, sender: "user", text }, { id: stamp + 1, sender: "assistant", text: getAutomatedReply(text) }]);
    setInput("");
  };

  if (config && !config.enabled) return null;

  return (
    <div className="fixed bottom-24 right-4 z-[80] lg:bottom-6">
      {open && (
        <section className="mb-3 flex h-[520px] max-h-[70vh] w-[calc(100vw-2rem)] max-w-sm flex-col overflow-hidden rounded-2xl border border-card-border bg-card shadow-2xl">
          <header className="flex items-center justify-between bg-gradient-to-r from-accent to-blue-700 px-4 py-3.5 text-white">
            <div>
              <p className="text-sm font-semibold">Trustpoint Customer Care</p>
              <p className="mt-0.5 text-[11px] text-blue-100">Automated help · Human handoff available</p>
            </div>
            <button onClick={() => setOpen(false)} aria-label="Close customer care" className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-xl hover:bg-white/20">×</button>
          </header>

          <div className="flex-1 space-y-3 overflow-y-auto bg-background/50 p-4">
            {messages.map((message) => (
              <div key={message.id} className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${message.sender === "user" ? "ml-auto rounded-br-md bg-accent text-white" : "rounded-bl-md border border-card-border bg-card"}`}>
                {message.text}
              </div>
            ))}
            <div className="flex flex-wrap gap-2 pt-1">
              {quickHelp.map((label) => (
                <button key={label} onClick={(event) => send(event, label)} className="rounded-full border border-card-border bg-card px-3 py-1.5 text-[11px] text-muted hover:border-accent/40 hover:text-accent">{label}</button>
              ))}
            </div>
          </div>

          <div className="border-t border-card-border bg-card p-3">
            <div className="mb-2 flex gap-2">
              {telegramUrl && <a href={telegramUrl} target="_blank" rel="noreferrer" className="flex-1 rounded-lg bg-[#229ED9] px-3 py-2 text-center text-xs font-semibold text-white">Telegram</a>}
              {config?.supportEmail && <a href={`mailto:${config.supportEmail}`} className="flex-1 rounded-lg border border-card-border px-3 py-2 text-center text-xs font-semibold hover:border-accent/40">Email</a>}
            </div>
            {!telegramUrl && !config?.supportEmail && <p className="mb-2 rounded-lg bg-amber-500/10 px-3 py-2 text-[11px] text-amber-700 dark:text-amber-300">Customer-care contacts have not been configured by the administrator yet.</p>}
            <form onSubmit={send} className="flex gap-2">
              <input value={input} onChange={(event) => setInput(event.target.value)} placeholder="Type your question…" className="min-w-0 flex-1 rounded-xl border border-card-border bg-background px-3 py-2.5 text-sm outline-none focus:border-accent" />
              <button className="rounded-xl bg-accent px-3.5 text-sm font-semibold text-white hover:bg-accent-hover" aria-label="Send message">Send</button>
            </form>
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
