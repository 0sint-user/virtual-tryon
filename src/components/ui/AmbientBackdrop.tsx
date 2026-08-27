export function AmbientBackdrop() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="absolute -top-[18%] -left-[22%] h-[62vmin] w-[62vmin] rounded-full bg-accent/25 blur-[110px] animate-ambient" />
      <div
        className="absolute top-[38%] -right-[26%] h-[58vmin] w-[58vmin] rounded-full bg-magenta/20 blur-[120px] animate-ambient"
        style={{ animationDelay: "-5s" }}
      />
      <div
        className="absolute -bottom-[24%] left-[12%] h-[52vmin] w-[52vmin] rounded-full bg-accent-soft/15 blur-[130px] animate-ambient"
        style={{ animationDelay: "-9s" }}
      />
      <div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_0%,transparent_20%,var(--color-canvas)_92%)]" />
    </div>
  );
}
