"use client";

import { useCallback, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";

class SplitPosition {
  private constructor(readonly ratio: number) {}

  static of(ratio: number): SplitPosition {
    return new SplitPosition(Math.min(1, Math.max(0, ratio)));
  }

  static center(): SplitPosition {
    return new SplitPosition(0.5);
  }

  static fromPointer(clientX: number, bounds: DOMRect): SplitPosition {
    return SplitPosition.of((clientX - bounds.left) / bounds.width);
  }

  shifted(delta: number): SplitPosition {
    return SplitPosition.of(this.ratio + delta);
  }

  get percent(): number {
    return this.ratio * 100;
  }

  get handleOffset(): string {
    return `clamp(22px, ${this.percent}%, calc(100% - 22px))`;
  }
}

interface BeforeAfterSliderProps {
  beforeUrl: string;
  afterUrl: string;
  aspectRatio: string;
  beforeLabel?: string;
  afterLabel?: string;
}

export function BeforeAfterSlider({
  beforeUrl,
  afterUrl,
  aspectRatio,
  beforeLabel = "До",
  afterLabel = "После",
}: BeforeAfterSliderProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const [split, setSplit] = useState<SplitPosition>(SplitPosition.center());
  const [dragging, setDragging] = useState(false);

  const updateFromPointer = useCallback((clientX: number) => {
    const bounds = frameRef.current?.getBoundingClientRect();
    if (bounds) {
      setSplit(SplitPosition.fromPointer(clientX, bounds));
    }
  }, []);

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    setDragging(true);
    updateFromPointer(event.clientX);
  };

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (dragging) {
      updateFromPointer(event.clientX);
    }
  };

  const stopDragging = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    setDragging(false);
  };

  return (
    <div
      ref={frameRef}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={stopDragging}
      onPointerCancel={stopDragging}
      className="relative mx-auto h-full max-w-full touch-none select-none overflow-hidden rounded-[var(--radius-card)] border border-stroke bg-surface"
      style={{ aspectRatio }}
    >
      <img src={beforeUrl} alt={beforeLabel} draggable={false} className="absolute inset-0 h-full w-full object-cover" />

      <div className="absolute inset-0" style={{ clipPath: `inset(0 0 0 ${split.percent}%)` }}>
        <img src={afterUrl} alt={afterLabel} draggable={false} className="absolute inset-0 h-full w-full object-cover" />
      </div>

      <span className="pointer-events-none absolute left-2.5 top-2.5 rounded-full bg-canvas/85 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.08em] text-main backdrop-blur-sm">
        {beforeLabel}
      </span>
      <span className="pointer-events-none absolute right-2.5 top-2.5 rounded-full bg-canvas/85 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.08em] text-second backdrop-blur-sm">
        {afterLabel}
      </span>

      <div
        className="pointer-events-none absolute inset-y-0 w-0.5 bg-white/85 shadow-[0_0_0_1px_rgba(60,36,17,0.12)]"
        style={{ left: `calc(${split.percent}% - 1px)` }}
      />

      <button
        type="button"
        role="slider"
        aria-label="Сравнение до и после"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(split.percent)}
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft") {
            setSplit(split.shifted(-0.04));
          }
          if (event.key === "ArrowRight") {
            setSplit(split.shifted(0.04));
          }
        }}
        className="absolute top-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-stroke bg-canvas text-main shadow-[0_8px_20px_-8px_rgba(60,36,17,0.55)]"
        style={{ left: split.handleOffset }}
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" aria-hidden>
          <path d="M10 8 6 12l4 4M14 8l4 4-4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
    </div>
  );
}
