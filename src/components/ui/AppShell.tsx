import type { ReactNode } from "react";

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="relative flex min-h-[100dvh] w-full justify-center bg-canvas">
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(120%_70%_at_50%_0%,var(--color-canvas-warm)_0%,var(--color-canvas)_60%)]"
      />
      <main
        className="relative flex h-[100dvh] w-full max-w-[430px] flex-col overflow-y-auto page-padding"
        style={{ paddingTop: "calc(var(--safe-top) + 14px)", paddingBottom: "calc(var(--safe-bottom) + 20px)" }}
      >
        {children}
      </main>
    </div>
  );
}
