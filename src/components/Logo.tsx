export function Logo({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <svg
        width="28"
        height="28"
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0"
      >
        <path
          d="M6 8L16 4L26 8V16L16 28L6 16V8Z"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinejoin="round"
          className="text-accent"
        />
        <path
          d="M16 4V28"
          stroke="currentColor"
          strokeWidth="2.2"
          className="text-accent"
        />
        <path
          d="M6 16H26"
          stroke="currentColor"
          strokeWidth="2.2"
          className="text-accent opacity-60"
        />
      </svg>
      <span className="text-lg font-semibold tracking-tight text-foreground">
        Trustpoint
      </span>
    </div>
  );
}
