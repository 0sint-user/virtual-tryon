export function ErrorNotice({ message }: { message: string }) {
  return (
    <p className="flex items-start gap-2 rounded-[14px] border border-danger/25 bg-danger/8 px-3.5 py-2.5 text-[13px] leading-snug text-danger">
      <svg viewBox="0 0 20 20" className="mt-[1px] h-4 w-4 shrink-0" fill="none" aria-hidden>
        <circle cx="10" cy="10" r="7.5" stroke="currentColor" strokeWidth="1.4" />
        <path d="M10 6.2v4.4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        <circle cx="10" cy="13.6" r="0.9" fill="currentColor" />
      </svg>
      <span>{message}</span>
    </p>
  );
}
