export function ErrorNotice({ message, tone = "danger" }: { message: string; tone?: "danger" | "warning" }) {
  const palette = tone === "danger" ? "border-danger/30 bg-danger/10 text-danger" : "border-white/12 bg-white/5 text-ink-muted";
  return (
    <p className={`flex items-start gap-2 rounded-2xl border px-3.5 py-2.5 text-[13px] leading-snug ${palette}`}>
      <svg viewBox="0 0 20 20" className="mt-0.5 h-4 w-4 shrink-0" fill="none" aria-hidden>
        <circle cx="10" cy="10" r="7.5" stroke="currentColor" strokeWidth="1.4" />
        <path d="M10 6.2v4.4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        <circle cx="10" cy="13.6" r="0.9" fill="currentColor" />
      </svg>
      <span>{message}</span>
    </p>
  );
}
