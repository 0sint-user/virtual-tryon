import type { ReactNode } from "react";

interface ScreenLayoutProps {
  heading?: ReactNode;
  children: ReactNode;
  footer: ReactNode;
  scrollable?: boolean;
}

export function ScreenLayout({ heading, children, footer, scrollable = true }: ScreenLayoutProps) {
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {heading && <div className="shrink-0">{heading}</div>}
      <div
        className={`mt-3 flex min-h-0 flex-1 flex-col ${
          scrollable ? "overflow-y-auto overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" : ""
        }`}
      >
        <div className={scrollable ? "flex min-h-full flex-col justify-center" : "flex min-h-0 flex-1 flex-col"}>
          {children}
        </div>
      </div>
      <div className="mt-3 shrink-0">{footer}</div>
    </div>
  );
}

export function ScreenHeading({ title, subtitle, accent }: { title: string; subtitle?: string; accent?: string }) {
  return (
    <>
      <h2 className="display-title text-center text-[clamp(24px,7vw,32px)] leading-[1.08] animate-rise">
        {title}
        {accent && (
          <>
            <br />
            <span className="text-second">{accent}</span>
          </>
        )}
      </h2>
      {subtitle && (
        <p
          className="mx-auto mt-2 max-w-[34ch] text-center text-[clamp(12px,3.4vw,14px)] leading-snug text-muted animate-rise"
          style={{ animationDelay: "60ms" }}
        >
          {subtitle}
        </p>
      )}
    </>
  );
}
