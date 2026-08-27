"use client";

import { useEffect, useRef, useState } from "react";

interface AppHeaderProps {
  onBack: (() => void) | null;
  onRestart: () => void;
  demo: boolean;
}

export function AppHeader({ onBack, onRestart, demo }: AppHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) {
      return;
    }
    const onPointerDown = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [menuOpen]);

  return (
    <header className="relative grid h-12 shrink-0 grid-cols-[auto_1fr_auto] items-center gap-1">
      <button
        type="button"
        onClick={() => onBack?.()}
        disabled={!onBack}
        aria-label="Назад"
        className="flex h-10 w-10 items-center justify-center rounded-full text-main transition-opacity disabled:opacity-0"
      >
        <svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" aria-hidden>
          <path d="M12.5 4.5 7 10l5.5 5.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      <span className="flex min-w-0 items-center justify-center gap-1.5 overflow-hidden">
        <span className="truncate text-[12px] font-bold uppercase tracking-[0.08em] text-second">LOOKSI AI</span>
        {demo && (
          <span className="shrink-0 rounded-full border border-stroke bg-surface px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.06em] text-muted">
            демо
          </span>
        )}
      </span>

      <div ref={containerRef} className="flex items-center justify-end">
        <button
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          aria-label="Меню"
          aria-expanded={menuOpen}
          className="flex h-10 w-10 items-center justify-center rounded-full text-main"
        >
          <svg viewBox="0 0 22 22" className="h-5 w-5" fill="none" aria-hidden>
            <path d="M3.5 6.5h15M3.5 11h15M3.5 15.5h15" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        </button>

        {menuOpen && (
          <div className="absolute right-0 top-12 z-20 w-52 overflow-hidden rounded-[18px] border border-stroke bg-surface shadow-[0_18px_40px_-24px_rgba(60,36,17,0.45)]">
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onRestart();
              }}
              className="w-full px-4 py-3.5 text-left text-[15px] font-medium text-main transition-colors hover:bg-canvas-warm"
            >
              Начать заново
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
