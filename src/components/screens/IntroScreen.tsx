"use client";

import { PrimaryButton } from "@/components/ui/Buttons";

const steps = [
  { title: "Загрузите себя", text: "Одно фото в полный рост" },
  { title: "Добавьте вещь", text: "Фото одежды с любого сайта" },
  { title: "Смотрите результат", text: "Нейросеть примерит за полминуты" },
];

export function IntroScreen({ onStart }: { onStart: () => void }) {
  return (
    <div className="flex flex-1 flex-col">
      <div className="flex flex-1 flex-col justify-center gap-10 py-8">
        <div className="animate-rise">
          <span className="inline-flex items-center gap-2 rounded-full border border-hairline bg-white/5 px-3.5 py-1.5 text-[12px] font-medium tracking-[0.02em] text-ink-muted">
            <span className="h-1.5 w-1.5 rounded-full accent-gradient" />
            Virtual Try-On
          </span>
          <h1 className="mt-5 text-[40px] font-semibold leading-[1.04] tracking-[-0.035em]">
            <span className="text-gradient">Примерьте вещь</span>
            <br />
            не выходя из дома
          </h1>
          <p className="mt-4 max-w-[34ch] text-[16px] leading-relaxed text-ink-muted">
            Загрузите своё фото и фото одежды — нейросеть покажет, как она сядет именно на вас.
          </p>
        </div>

        <ol className="flex flex-col gap-2.5">
          {steps.map((step, index) => (
            <li
              key={step.title}
              className="surface-card flex items-center gap-3.5 p-3.5 animate-rise"
              style={{ animationDelay: `${120 + index * 90}ms` }}
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-hairline-strong text-[14px] font-semibold tabular-nums text-accent-soft">
                {index + 1}
              </span>
              <span>
                <span className="block text-[15px] font-medium tracking-[-0.01em] text-ink">{step.title}</span>
                <span className="block text-[13px] text-ink-muted">{step.text}</span>
              </span>
            </li>
          ))}
        </ol>
      </div>

      <div className="animate-rise" style={{ animationDelay: "420ms" }}>
        <PrimaryButton onClick={onStart}>
          Начать
          <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" aria-hidden>
            <path d="M4 10h11m0 0-4.2-4.2M15 10l-4.2 4.2" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </PrimaryButton>
        <p className="mt-3 text-center text-[12px] text-ink-faint">Фото обрабатываются на устройстве и не сохраняются</p>
      </div>
    </div>
  );
}
