"use client";

import { useEffect, useState } from "react";
import { JobStatus } from "@/core/entities/JobStatus";
import { SessionState, TryOnSession } from "@/client/session/TryOnSession";
import { ProgressRing } from "@/components/ui/ProgressRing";
import { TextButton } from "@/components/ui/Buttons";

const phrases: readonly string[] = [
  "Читаем силуэт и позу",
  "Разбираем крой вещи",
  "Совмещаем ткань с фигурой",
  "Подгоняем свет и тени",
  "Наводим финальную резкость",
];

export function ProcessingScreen({ session, state }: { session: TryOnSession; state: SessionState }) {
  const [phraseIndex, setPhraseIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setPhraseIndex((current) => (current + 1) % phrases.length), 3200);
    return () => clearInterval(timer);
  }, []);

  const submitting = state.job === null;
  const queued = state.job?.status === JobStatus.Queued;
  const seconds = Math.floor(state.elapsedMs / 1000);
  const slow = seconds > 45;

  const title = submitting ? "Отправляем" : queued ? "В очереди" : "Генерируем";
  const headline = submitting
    ? "Загружаем фото на сервер"
    : queued
      ? state.job?.queuePosition
        ? `Перед вами ${state.job.queuePosition} в очереди`
        : "Ждём свободный слот у модели"
      : phrases[phraseIndex];
  const hint = submitting
    ? "Не закрывайте вкладку"
    : slow
      ? "Модель загружена сильнее обычного — ещё немного"
      : "Обычно занимает меньше минуты";

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-8 text-center">
      <ProgressRing value={state.progress} label={title} caption={`${seconds} с`} />

      <div className="min-h-[3.5rem]">
        <p key={headline} className="text-[17px] font-medium tracking-[-0.01em] animate-rise">
          {headline}
        </p>
        <p className="mt-2 text-[13px] leading-snug text-ink-muted">{hint}</p>
      </div>

      <div className="flex w-full max-w-[280px] justify-center">
        <TextButton onClick={() => session.cancel()}>Отменить</TextButton>
      </div>
    </div>
  );
}
