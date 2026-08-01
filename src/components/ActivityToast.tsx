"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type Activity = {
  id: string;
  type: "signup" | "signin" | "deposit" | "withdrawal";
  firstName: string;
  amount?: number;
  occurredAt: string;
};

const STORAGE_KEY = "trustpoint-seen-public-activity";

function activityMessage(activity: Activity) {
  const amount = activity.amount?.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  if (activity.type === "deposit") return `${activity.firstName} deposited $${amount}`;
  if (activity.type === "withdrawal") return `${activity.firstName} withdrew $${amount}`;
  if (activity.type === "signup") return `${activity.firstName} created an account`;
  return `${activity.firstName} signed in`;
}

export function ActivityToast() {
  const [current, setCurrent] = useState<Activity | null>(null);
  const queueRef = useRef<Activity[]>([]);
  const showingRef = useRef(false);
  const firstLoadRef = useRef(true);

  const showNext = useCallback(() => {
    function displayNext() {
      if (showingRef.current || queueRef.current.length === 0) return;
      const next = queueRef.current.shift() || null;
      if (!next) return;

      showingRef.current = true;
      setCurrent(next);
      window.setTimeout(() => {
        setCurrent(null);
        showingRef.current = false;
        window.setTimeout(displayNext, 500);
      }, 10_000);
    }

    displayNext();
  }, []);

  const poll = useCallback(async () => {
    try {
      const response = await fetch("/api/public/activity", { cache: "no-store" });
      if (!response.ok) return;
      const data = await response.json();
      const events = (data.activity || []) as Activity[];
      const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]") as string[];
      const seen = new Set(stored);
      const unseen = events.filter((event) => !seen.has(event.id));

      if (firstLoadRef.current) {
        firstLoadRef.current = false;
        if (unseen[0]) queueRef.current.push(unseen[0]);
      } else {
        queueRef.current.push(...unseen.reverse());
      }

      const updatedSeen = [...events.map((event) => event.id), ...stored].slice(0, 80);
      localStorage.setItem(STORAGE_KEY, JSON.stringify([...new Set(updatedSeen)]));
      showNext();
    } catch {
      // Public activity is optional and should never interrupt the page.
    }
  }, [showNext]);

  useEffect(() => {
    const timer = window.setTimeout(poll, 1800);
    const interval = window.setInterval(poll, 15_000);
    return () => {
      window.clearTimeout(timer);
      window.clearInterval(interval);
    };
  }, [poll]);

  if (!current) return null;

  return (
    <div className="activity-toast fixed bottom-24 left-4 z-[70] w-[calc(100%-2rem)] max-w-sm rounded-2xl border border-card-border bg-card/95 p-4 shadow-2xl backdrop-blur lg:bottom-6">
      <div className="flex items-center gap-3">
        <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-base ${current.type === "deposit" || current.type === "signup" ? "bg-success/10 text-success" : "bg-accent/10 text-accent"}`}>
          {current.type === "signup" ? "✓" : current.type === "signin" ? "↗" : current.type === "deposit" ? "↓" : "↑"}
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold">{activityMessage(current)}</p>
          <p className="mt-0.5 text-xs text-muted">Verified Trustpoint activity</p>
        </div>
        <button onClick={() => setCurrent(null)} aria-label="Dismiss notification" className="text-muted hover:text-foreground">×</button>
      </div>
      <div className="absolute inset-x-3 bottom-0 h-0.5 overflow-hidden rounded-full bg-card-border">
        <span className="activity-toast-progress block h-full bg-accent" />
      </div>
    </div>
  );
}
