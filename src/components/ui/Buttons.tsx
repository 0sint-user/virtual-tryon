"use client";

import type { ButtonHTMLAttributes, ReactNode } from "react";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & { children: ReactNode };

export function PrimaryButton({ children, className = "", disabled, ...rest }: ButtonProps) {
  return (
    <button
      {...rest}
      disabled={disabled}
      className={`group relative w-full overflow-hidden rounded-full px-6 py-4 text-[17px] font-semibold tracking-[-0.01em] text-white transition-all duration-200 active:scale-[0.985] disabled:pointer-events-none disabled:opacity-35 ${className}`}
    >
      <span className="absolute inset-0 accent-gradient" />
      <span className="absolute inset-0 opacity-0 transition-opacity duration-200 group-hover:opacity-100 bg-white/12" />
      {!disabled && (
        <span className="absolute inset-y-0 -left-1/3 w-1/3 skew-x-[-18deg] bg-white/22 blur-md animate-shimmer" />
      )}
      <span className="relative flex items-center justify-center gap-2">{children}</span>
    </button>
  );
}

export function SecondaryButton({ children, className = "", ...rest }: ButtonProps) {
  return (
    <button
      {...rest}
      className={`w-full rounded-full border border-hairline-strong bg-white/[0.04] px-6 py-4 text-[16px] font-medium text-ink transition-all duration-200 hover:bg-white/[0.08] active:scale-[0.985] disabled:opacity-40 ${className}`}
    >
      <span className="flex items-center justify-center gap-2">{children}</span>
    </button>
  );
}

export function TextButton({ children, className = "", ...rest }: ButtonProps) {
  return (
    <button
      {...rest}
      className={`rounded-full px-3 py-2 text-[14px] font-medium text-ink-muted transition-colors hover:text-ink active:text-ink ${className}`}
    >
      {children}
    </button>
  );
}
