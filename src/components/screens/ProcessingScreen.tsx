"use client";

import { JobStatus } from "@/core/entities/JobStatus";
import { SessionState, TryOnSession } from "@/client/session/TryOnSession";
import { AnalysisSteps, type AnalysisStep } from "@/components/ui/AnalysisSteps";
import { ProgressRing } from "@/components/ui/ProgressRing";
import { QuietButton } from "@/components/ui/Buttons";

const steps: readonly AnalysisStep[] = [
  {
    title: "Читаем силуэт",
    icon: (
      <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" aria-hidden>
        <circle cx="12" cy="7" r="3.2" stroke="currentColor" strokeWidth="1.5" />
        <path d="M6 14h12v7H6z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    title: "Разбираем крой",
    icon: (
      <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" aria-hidden>
        <path d="M9 4 5 6l1.5 3.5L8 8.8V20h8V8.8l1.5.7L19 6l-4-2a3 3 0 0 1-6 0Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    title: "Совмещаем ткань",
    icon: (
      <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" aria-hidden>
        <path d="M3 16c2.5-4 5-4 7.5 0s5 4 7.5 0M3 10c2.5-4 5-4 7.5 0s5 4 7.5 0" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    title: "Наводим резкость",
    icon: (
      <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" aria-hidden>
        <path d="m12 3 1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M18 16.5 19 19l2.5 1-2.5 1-1 2.5-1-2.5-2.5-1 2.5-1z" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" />
      </svg>
    ),
  },
];

export function ProcessingScreen({ session, state }: { session: TryOnSession; state: SessionState }) {
  const submitting = state.job === null;
  const queued = state.job?.status === JobStatus.Queued;
  const seconds = Math.floor(state.elapsedMs / 1000);
  const slow = seconds > 45;

  const hint = submitting
    ? "Отправляем фото на сервер, не закрывай вкладку"
    : queued
      ? state.job?.queuePosition
        ? `Перед тобой ${state.job.queuePosition} в очереди`
        : "Ждём свободный слот у модели"
      : slow
        ? "Модель загружена сильнее обычного — ещё немного"
        : "Обычно занимает меньше минуты";

  return (
    <div className="flex flex-1 flex-col">
      <div className="flex flex-1 flex-col justify-center">
        <h2 className="display-title text-center text-[30px] leading-[1.14] animate-rise">
          AI примеряет
          <br />
          <span className="text-second">вещь на тебя</span>
        </h2>

        <div className="mt-7">
          <ProgressRing value={state.progress} />
        </div>

        <p className="mt-5 text-center text-[14px] leading-snug text-muted">{hint}</p>
        <p className="mt-1 text-center text-[12px] tabular-nums text-faint">{seconds} с</p>

        <div className="mt-7">
          <AnalysisSteps steps={steps} progress={state.progress} />
        </div>
      </div>

      <div className="mt-6 flex justify-center">
        <QuietButton onClick={() => session.cancel()}>Отменить</QuietButton>
      </div>
    </div>
  );
}
