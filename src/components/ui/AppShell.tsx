import type { ReactNode } from "react";

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="relative flex h-[100dvh] w-full justify-center overflow-hidden bg-canvas">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_70%_at_50%_0%,var(--color-canvas-warm)_0%,var(--color-canvas)_60%)]"
      />
      <main
        className="relative flex h-full w-full max-w-[430px] flex-col overflow-hidden page-padding"
        style={{ paddingTop: "calc(var(--safe-top) + 12px)", paddingBottom: "calc(var(--safe-bottom) + 16px)" }}
      >
        {children}
      </main>
    </div>
  );
}
