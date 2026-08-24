export function Logo({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <svg width="31" height="34" viewBox="0 0 34 38" fill="none" xmlns="http://www.w3.org/2000/svg" className="shrink-0" aria-hidden="true">
        <path d="M17 2.5 31 7v11.5L17 35 3 18.5V7L17 2.5Z" stroke="#F5B739" strokeWidth="2" fill="rgba(245,183,57,.06)" />
        <path d="M9 9h16v4.2h-5.6V28h-4.8V13.2H9V9Z" fill="#F8FAFC" />
        <path d="M6.2 6.2 17 2.5l10.8 3.7" stroke="#F8FAFC" strokeWidth="1.2" opacity=".8" />
      </svg>
      <span className="text-[17px] font-bold tracking-[0.035em] text-foreground">TRUSTPOINT</span>
    </div>
  );
}
