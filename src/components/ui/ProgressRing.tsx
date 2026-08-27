export function ProgressRing({ value, label, caption }: { value: number; label: string; caption?: string }) {
  const clamped = Math.min(1, Math.max(0, value));
  const radius = 78;
  const circumference = 2 * Math.PI * radius;

  return (
    <div className="relative flex h-[210px] w-[210px] items-center justify-center">
      <div className="absolute inset-6 rounded-full bg-accent/18 blur-2xl animate-pulse-soft" />
      <svg viewBox="0 0 180 180" className="h-full w-full -rotate-90">
        <defs>
          <linearGradient id="ring-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="var(--color-accent)" />
            <stop offset="100%" stopColor="var(--color-magenta)" />
          </linearGradient>
        </defs>
        <circle cx="90" cy="90" r={radius} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="6" />
        <circle
          cx="90"
          cy="90"
          r={radius}
          fill="none"
          stroke="url(#ring-gradient)"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - clamped)}
          style={{ transition: "stroke-dashoffset 420ms cubic-bezier(0.22, 1, 0.36, 1)" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-[44px] font-semibold leading-none tracking-[-0.03em] tabular-nums text-gradient">
          {Math.round(clamped * 100)}
          <span className="text-[22px]">%</span>
        </span>
        <span className="mt-2 text-[14px] font-medium text-ink">{label}</span>
        {caption && <span className="mt-1 text-[12px] text-ink-faint tabular-nums">{caption}</span>}
      </div>
    </div>
  );
}
