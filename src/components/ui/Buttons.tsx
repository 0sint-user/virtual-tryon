"use client";

import type { ButtonHTMLAttributes, ReactNode } from "react";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & { children: ReactNode };

export function PrimaryButton({ children, className = "", disabled, ...rest }: ButtonProps) {
  return (
    <button
      {...rest}
      disabled={disabled}
      className={`relative h-14 w-full overflow-hidden rounded-[var(--radius-control)] px-6 text-[16px] font-semibold text-white transition-transform duration-150 active:scale-[0.99] disabled:pointer-events-none ${
        disabled ? "bg-stroke text-faint" : "gold-surface"
      } ${className}`}
    >
      {!disabled && (
        <span aria-hidden className="pointer-events-none absolute inset-y-0 -left-1/3 w-1/4 skew-x-[-18deg] bg-white/25 blur-md animate-sheen" />
      )}
      <span className="relative flex items-center justify-center gap-2">{children}</span>
    </button>
  );
}

export function OutlineButton({ children, className = "", ...rest }: ButtonProps) {
  return (
    <button
      {...rest}
      className={`h-12 w-full rounded-[16px] border border-stroke bg-surface px-4 text-[15px] font-medium text-main transition-colors duration-150 hover:border-second/50 active:bg-canvas-warm disabled:opacity-45 ${className}`}
    >
      <span className="flex items-center justify-center gap-2">{children}</span>
    </button>
  );
}

export function AccentOutlineButton({ children, className = "", ...rest }: ButtonProps) {
  return (
    <button
      {...rest}
      className={`h-12 w-full rounded-[16px] border border-second/40 bg-surface px-4 text-[15px] font-semibold text-second transition-colors duration-150 hover:bg-canvas-warm active:bg-canvas-warm disabled:opacity-45 ${className}`}
    >
      <span className="flex items-center justify-center gap-2">{children}</span>
    </button>
  );
}

export function QuietButton({ children, className = "", ...rest }: ButtonProps) {
  return (
    <button
      {...rest}
      className={`rounded-full px-4 py-2.5 text-[14px] font-medium text-muted transition-colors hover:text-main ${className}`}
    >
      {children}
    </button>
  );
}
