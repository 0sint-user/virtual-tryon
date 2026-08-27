import type { ReactNode } from "react";
import { AmbientBackdrop } from "./AmbientBackdrop";

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="relative min-h-[100dvh] w-full">
      <AmbientBackdrop />
      <main className="mx-auto w-full max-w-[540px] screen-shell">{children}</main>
    </div>
  );
}
