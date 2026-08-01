"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type Activity = {
  id: string;
  type: "signup" | "signin" | "deposit" | "withdrawal";
  firstName: string;
  amount?: number;
  occurredAt: string;
};

function activityMessage(activity: Activity) {
  const amount = activity.amount?.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  if (activity.type === "deposit") return `${activity.firstName} deposited $${amount}`;
  if (activity.type === "withdrawal") return `${activity.firstName} withdrew $${amount}`;
  if (activity.type === "signup") return `${activity.firstName} created an account`;
  return `${activity.firstName} signed in`;
}

export function ActivityToast() {
  const [current, setCurrent] = useState<Activity | null>(null);
  const activityRef = useRef<Activity[]>([]);
  const cursorRef = useRef(0);
  const hideTimerRef = useRef<number | null>(null);

  const showNext = useCallback(() => {
    const activity = activityRef.current;
    if (activity.length === 0) return;

    const next = activity[cursorRef.current % activity.length];
    cursorRef.current = (cursorRef.current + 1) % activity.length;
    setCurrent(next);

    if (hideTimerRef.current) window.clearTimeout(hideTimerRef.current);
    hideTimerRef.current = window.setTimeout(() => setCurrent(null), 10_000);
  }, []);

  const poll = useCallback(async () => {
    try {
      const response = await fetch("/api/public/activity", { cache: "no-store" });
      if (!response.ok) return;
      const data = await response.json();
      const events = (data.activity || []) as Activity[];
      activityRef.current = events;
    } catch {
      // Public activity is optional and should never interrupt the page.
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(async () => {
      await poll();
      showNext();
    }, 1800);
    const interval = window.setInterval(poll, 15_000);
    const displayInterval = window.setInterval(showNext, 12_000);
    return () => {
      window.clearTimeout(timer);
      window.clearInterval(interval);
      window.clearInterval(displayInterval);
      if (hideTimerRef.current) window.clearTimeout(hideTimerRef.current);
    };
  }, [poll, showNext]);

  const dismiss = () => {
    if (hideTimerRef.current) window.clearTimeout(hideTimerRef.current);
    setCurrent(null);
  };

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
        <button onClick={dismiss} aria-label="Dismiss notification" className="text-muted hover:text-foreground">×</button>
      </div>
      <div className="absolute inset-x-3 bottom-0 h-0.5 overflow-hidden rounded-full bg-card-border">
        <span className="activity-toast-progress block h-full bg-accent" />
      </div>
    </div>
  );
}
