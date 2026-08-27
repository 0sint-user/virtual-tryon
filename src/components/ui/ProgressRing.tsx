export function ProgressRing({ value }: { value: number }) {
  const clamped = Math.min(1, Math.max(0, value));
  const radius = 86;
  const circumference = 2 * Math.PI * radius;

  return (
    <div className="relative aspect-square w-[clamp(150px,52vw,208px)] max-h-full">
      <svg viewBox="0 0 200 200" className="h-full w-full -rotate-90">
        <defs>
          <linearGradient id="ring-gold" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="var(--color-gold-light)" />
            <stop offset="100%" stopColor="var(--color-gold-deep)" />
          </linearGradient>
        </defs>
        <circle cx="100" cy="100" r={radius} fill="none" stroke="var(--color-stroke)" strokeWidth="4" />
        <circle
          cx="100"
          cy="100"
          r={radius}
          fill="none"
          stroke="url(#ring-gold)"
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - clamped)}
          style={{ transition: "stroke-dashoffset 500ms cubic-bezier(0.22, 1, 0.36, 1)" }}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="display-title text-[clamp(34px,13vw,52px)] leading-none tabular-nums">
          {Math.round(clamped * 100)}
          <span className="text-[0.66em]">%</span>
        </span>
      </div>
    </div>
  );
}
