"use client";

import { useMemo, useState } from "react";
import { ImageRole } from "@/core/entities/ImageRole";
import { ImageSaver, SaveOutcome } from "@/client/session/ImageSaver";
import { SessionState, TryOnSession } from "@/client/session/TryOnSession";
import { PrimaryButton, SecondaryButton, TextButton } from "@/components/ui/Buttons";
import { ErrorNotice } from "@/components/ui/ErrorNotice";

export function ResultScreen({ session, state }: { session: TryOnSession; state: SessionState }) {
  const saver = useMemo(() => new ImageSaver(), []);
  const [comparing, setComparing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [failure, setFailure] = useState<string | null>(null);
  const [renderAttempt, setRenderAttempt] = useState(0);
  const [renderFailed, setRenderFailed] = useState(false);

  const generated = state.job?.images[0];
  const original = state.images[ImageRole.Person];
  if (!generated) {
    return null;
  }

  const handleSave = async () => {
    setSaving(true);
    setFailure(null);
    setNotice(null);
    try {
      const outcome = await saver.save(generated.url);
      setNotice(outcome === SaveOutcome.Shared ? "Отправлено" : "Файл сохранён");
    } catch {
      setFailure("Не удалось сохранить. Задержите палец на фото и выберите «Сохранить».");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-1 flex-col">
      <div className="flex-1">
        <h2 className="text-[28px] font-semibold leading-tight tracking-[-0.03em] animate-rise">Готово</h2>
        <p className="mt-2 text-[15px] text-ink-muted animate-rise" style={{ animationDelay: "60ms" }}>
          Так вещь смотрится на вашем фото.
        </p>

        <div
          className="relative mt-5 overflow-hidden rounded-[var(--radius-card)] border border-hairline bg-surface animate-rise"
          style={{ animationDelay: "120ms", aspectRatio: generated.width && generated.height ? `${generated.width}/${generated.height}` : "3/4" }}
        >
          {renderFailed && !comparing ? (
            <div className="flex h-full w-full flex-col items-center justify-center gap-3 px-6 text-center">
              <p className="text-[14px] leading-snug text-ink-muted">
                Изображение не догрузилось — похоже, связь оборвалась.
              </p>
              <button
                type="button"
                onClick={() => {
                  setRenderFailed(false);
                  setRenderAttempt((current) => current + 1);
                }}
                className="rounded-full border border-hairline-strong px-4 py-2 text-[13px] font-medium text-ink"
              >
                Загрузить ещё раз
              </button>
            </div>
          ) : (
            <img
              key={renderAttempt}
              src={
                comparing && original
                  ? original.previewUrl
                  : `${saver.viewUrl(generated.url)}${renderAttempt > 0 ? `&retry=${renderAttempt}` : ""}`
              }
              alt={comparing ? "Исходное фото" : "Результат примерки"}
              className="h-full w-full object-cover"
              onError={() => setRenderFailed(true)}
            />
          )}
          {comparing && (
            <span className="absolute left-3 top-3 rounded-full bg-canvas/70 px-3 py-1 text-[12px] font-medium backdrop-blur">
              До
            </span>
          )}
          {original && (
            <button
              type="button"
              onPointerDown={() => setComparing(true)}
              onPointerUp={() => setComparing(false)}
              onPointerLeave={() => setComparing(false)}
              onContextMenu={(event) => event.preventDefault()}
              className="absolute bottom-3 right-3 rounded-full border border-hairline-strong bg-canvas/70 px-4 py-2 text-[13px] font-medium backdrop-blur transition-colors active:bg-canvas/90"
            >
              Удержать — до
            </button>
          )}
        </div>

        {notice && <p className="mt-3 text-center text-[13px] text-success">{notice}</p>}
        {failure && (
          <div className="mt-3">
            <ErrorNotice message={failure} />
          </div>
        )}
      </div>

      <div className="mt-6 flex flex-col gap-2.5">
        <PrimaryButton onClick={() => void handleSave()} disabled={saving || renderFailed}>
          {saving ? "Сохраняем…" : "Сохранить фото"}
        </PrimaryButton>
        <SecondaryButton onClick={() => session.restart()}>Примерить другую вещь</SecondaryButton>
        <div className="flex justify-center">
          <TextButton onClick={() => session.backToUpload()}>Вернуться к фото</TextButton>
        </div>
      </div>
    </div>
  );
}
