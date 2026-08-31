"use client";

type Props = {
  open: boolean;
  busy?: boolean;
  error?: string;
  title?: string;
  onAllow: () => void;
  onDeny: () => void;
};

export function LocationConsent({
  open,
  busy,
  error,
  title = "Allow location",
  onAllow,
  onDeny,
}: Props) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="location-consent-title"
        className="w-full max-w-md rounded-2xl border border-card-border bg-card p-7 shadow-2xl"
      >
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-accent/30 bg-accent/10 text-accent">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11Z" />
            <circle cx="12" cy="10" r="2.5" />
          </svg>
        </div>
        <h2 id="location-consent-title" className="text-xl font-semibold">{title}</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          TrustPoint requires your precise location to continue. Administrators can see the exact coordinates for account security. If you do not allow location, access is terminated.
        </p>
        {error && (
          <p className="mt-3 rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-sm text-red-500">{error}</p>
        )}
        <div className="mt-6 grid gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={onAllow}
            className="w-full rounded-xl bg-accent py-3 text-sm font-semibold text-white hover:bg-accent-hover disabled:opacity-60"
          >
            {busy ? "Getting precise location…" : "Allow location"}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={onDeny}
            className="w-full rounded-xl border border-card-border py-3 text-sm font-medium text-muted hover:text-foreground disabled:opacity-60"
          >
            Don't allow
          </button>
        </div>
      </div>
    </div>
  );
}
