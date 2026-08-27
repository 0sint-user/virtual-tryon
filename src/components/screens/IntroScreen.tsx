"use client";

import { PrimaryButton } from "@/components/ui/Buttons";

const benefits = [
  { title: "Загрузи себя", text: "Одно фото в полный рост" },
  { title: "Добавь вещь", text: "Фото одежды с любого сайта" },
  { title: "Смотри результат", text: "Нейросеть примерит за полминуты" },
];

export function IntroScreen({ onStart }: { onStart: () => void }) {
  return (
    <div className="flex flex-1 flex-col">
      <div className="flex-1">
        <h1 className="display-title mt-2 text-center text-[40px] leading-[1.12] animate-rise">
          Примерь свой
          <br />
          <span className="text-second">WOW-образ</span>
        </h1>

        <p
          className="mx-auto mt-3 max-w-[30ch] text-center text-[14px] leading-relaxed text-muted animate-rise"
          style={{ animationDelay: "60ms" }}
        >
          Загрузи своё фото и фото вещи — увидишь, как она сядет именно на тебя.
        </p>

        <HeroCanvas />

        <ol className="mt-5 flex flex-col gap-2">
          {benefits.map((benefit, index) => (
            <li
              key={benefit.title}
              className="card-surface flex items-center gap-3.5 px-4 py-3.5 animate-rise"
              style={{ animationDelay: `${220 + index * 80}ms` }}
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-second/35 text-[13px] font-semibold tabular-nums text-second">
                {index + 1}
              </span>
              <span>
                <span className="block text-[15px] font-semibold text-main">{benefit.title}</span>
                <span className="block text-[13px] text-muted">{benefit.text}</span>
              </span>
            </li>
          ))}
        </ol>
      </div>

      <div className="mt-6 animate-rise" style={{ animationDelay: "460ms" }}>
        <PrimaryButton onClick={onStart}>Узнать свой результат</PrimaryButton>
        <p className="mt-3 text-center text-[12px] text-faint">Фото обрабатываются на устройстве и не сохраняются</p>
      </div>
    </div>
  );
}

function HeroCanvas() {
  return (
    <div
      className="relative mt-5 overflow-hidden rounded-[var(--radius-card)] border border-stroke animate-rise"
      style={{ animationDelay: "120ms", aspectRatio: "4/3" }}
    >
      <div className="absolute inset-0 bg-[linear-gradient(135deg,#fbf5ec_0%,#f0e2d0_52%,#e6d2ba_100%)]" />
      <div className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-white/70" />

      <div className="absolute inset-0 grid grid-cols-2">
        <div className="flex flex-col items-center justify-center gap-3">
          <PersonGlyph className="h-24 w-24 text-main/25" />
          <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-main/45">До</span>
        </div>
        <div className="flex flex-col items-center justify-center gap-3">
          <DressedGlyph className="h-24 w-24 text-second/70" />
          <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-second">После</span>
        </div>
      </div>

      <div className="absolute left-1/2 top-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-stroke bg-canvas shadow-[0_6px_18px_-8px_rgba(60,36,17,0.5)]">
        <svg viewBox="0 0 24 24" className="h-4 w-4 text-main" fill="none" aria-hidden>
          <path d="M10 8 6 12l4 4M14 8l4 4-4 4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    </div>
  );
}

function PersonGlyph({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden>
      <circle cx="32" cy="14" r="8" stroke="currentColor" strokeWidth="2" />
      <path d="M18 30h28v18H18z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      <path d="M25 48v12M39 48v12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function DressedGlyph({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden>
      <circle cx="32" cy="14" r="8" stroke="currentColor" strokeWidth="2" />
      <path
        d="M24 26 14 31l4 9 4-2v22h20V38l4 2 4-9-10-5a8 8 0 0 1-16 0Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  );
}
