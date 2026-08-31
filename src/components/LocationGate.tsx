"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LocationConsent } from "./LocationConsent";
import {
  clearLocationGranted,
  hasLocationGrantedThisSession,
  isLocationDeniedError,
  markLocationGranted,
  requestPreciseLocation,
} from "@/lib/location-client";

export function LocationGate({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [prompt, setPrompt] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (hasLocationGrantedThisSession()) {
      setReady(true);
      return;
    }
    setPrompt(true);
  }, []);

  async function terminate() {
    clearLocationGranted();
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {
      /* continue to the blocked page */
    }
    router.replace("/access-denied");
  }

  async function allow() {
    setBusy(true);
    setError("");
    try {
      const location = await requestPreciseLocation();
      const res = await fetch("/api/auth/location", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ location, source: "session" }),
      });
      if (res.status === 401) {
        router.replace("/login");
        return;
      }
      if (!res.ok) throw new Error("Could not save location");
      markLocationGranted();
      setPrompt(false);
      setReady(true);
    } catch (e) {
      if (isLocationDeniedError(e)) {
        await terminate();
        return;
      }
      setError("Could not verify your location. Allow location to continue.");
      setBusy(false);
    }
  }

  if (!ready) {
    return (
      <>
        <LocationConsent open={prompt} busy={busy} error={error} onAllow={allow} onDeny={terminate} />
        <div className="min-h-screen bg-background" />
      </>
    );
  }

  return <>{children}</>;
}
