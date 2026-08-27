"use client";

import { useMemo, useState } from "react";
import { ImageRole } from "@/core/entities/ImageRole";
import { ImageSaver, SaveOutcome } from "@/client/session/ImageSaver";
import { RemoteImagePhase, useRemoteImage } from "@/client/react/useRemoteImage";
import { SessionState, TryOnSession } from "@/client/session/TryOnSession";
import { BeforeAfterSlider } from "@/components/ui/BeforeAfterSlider";
import { OutlineButton, PrimaryButton, QuietButton } from "@/components/ui/Buttons";
import { ErrorNotice } from "@/components/ui/ErrorNotice";

export function ResultScreen({ session, state }: { session: TryOnSession; state: SessionState }) {
  const saver = useMemo(() => new ImageSaver(), []);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  const generated = state.job?.images[0];
  const original = state.images[ImageRole.Person];
  const remote = useRemoteImage(generated?.url);

  if (!generated) {
    return null;
  }

  const aspectRatio =
    generated.width && generated.height ? `${generated.width}/${generated.height}` : original?.dimensions
      ? `${original.dimensions.width}/${original.dimensions.height}`
      : "3/4";

  const handleSave = async () => {
    setSaving(true);
    setSaveError(null);
    setNotice(null);
    try {
      const outcome = await saver.save(remote.url ?? generated.url);
      setNotice(outcome === SaveOutcome.Shared ? "Отправлено" : "Файл сохранён");
    } catch {
      setSaveError("Не удалось сохранить. Задержи палец на фото и выбери «Сохранить».");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-1 flex-col">
      <div className="flex-1">
        <h2 className="display-title mt-1 text-center text-[32px] leading-none animate-rise">Твой новый образ</h2>
        <p className="mt-3 text-center text-[14px] text-muted animate-rise" style={{ animationDelay: "60ms" }}>
          Потяни ползунок, чтобы сравнить до и после.
        </p>

        <div className="mt-5 animate-rise" style={{ animationDelay: "120ms" }}>
          {remote.phase === RemoteImagePhase.Ready && remote.url && original ? (
            <BeforeAfterSlider beforeUrl={original.previewUrl} afterUrl={remote.url} aspectRatio={aspectRatio} />
          ) : remote.phase === RemoteImagePhase.Failed ? (
            <ResultFailure message={remote.error?.message ?? "Изображение не загрузилось."} onRetry={remote.retry} aspectRatio={aspectRatio} />
          ) : (
            <ResultSkeleton aspectRatio={aspectRatio} />
          )}
        </div>

        {notice && <p className="mt-3 text-center text-[13px] font-medium text-success">{notice}</p>}
        {saveError && (
          <div className="mt-3">
            <ErrorNotice message={saveError} />
          </div>
        )}
      </div>

      <div className="mt-6 flex flex-col gap-2.5">
        <PrimaryButton onClick={() => void handleSave()} disabled={saving || remote.phase !== RemoteImagePhase.Ready}>
          {saving ? "Сохраняем…" : "Сохранить фото"}
        </PrimaryButton>
        <OutlineButton onClick={() => session.restart()}>Примерить другую вещь</OutlineButton>
        <div className="flex justify-center">
          <QuietButton onClick={() => session.backToUpload()}>Вернуться к фото</QuietButton>
        </div>
      </div>
    </div>
  );
}

function ResultSkeleton({ aspectRatio }: { aspectRatio: string }) {
  return (
    <div
      className="relative flex w-full items-center justify-center overflow-hidden rounded-[var(--radius-card)] border border-stroke bg-surface-muted"
      style={{ aspectRatio }}
    >
      <span
        aria-hidden
        className="absolute inset-y-0 -left-1/3 w-1/3 skew-x-[-16deg] bg-white/70 blur-xl animate-sheen"
      />
      <div className="relative flex flex-col items-center gap-3">
        <span className="h-8 w-8 rounded-full border-2 border-stroke border-t-second animate-spin-slow" />
        <span className="text-[13px] text-muted">Загружаем результат…</span>
      </div>
    </div>
  );
}

function ResultFailure({ message, onRetry, aspectRatio }: { message: string; onRetry: () => void; aspectRatio: string }) {
  return (
    <div
      className="flex w-full flex-col items-center justify-center gap-4 rounded-[var(--radius-card)] border border-stroke bg-surface-muted px-8 text-center"
      style={{ aspectRatio }}
    >
      <span className="flex h-12 w-12 items-center justify-center rounded-full border border-danger/30 bg-danger/8">
        <svg viewBox="0 0 24 24" className="h-6 w-6 text-danger" fill="none" aria-hidden>
          <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.5" />
          <path d="M12 7.5v5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
          <circle cx="12" cy="16.2" r="1" fill="currentColor" />
        </svg>
      </span>
      <p className="text-[14px] leading-snug text-muted">{message}</p>
      <button
        type="button"
        onClick={onRetry}
        className="h-11 rounded-[16px] border border-second/40 bg-surface px-6 text-[14px] font-semibold text-second"
      >
        Загрузить ещё раз
      </button>
    </div>
  );
}
