"use client";

import { SessionState, TryOnSession } from "@/client/session/TryOnSession";
import { OutlineButton, PrimaryButton } from "@/components/ui/Buttons";
import { ScreenLayout } from "@/components/ui/ScreenLayout";

export function FailureScreen({ session, state }: { session: TryOnSession; state: SessionState }) {
  const error = state.error;
  const retryable = error?.retryable ?? true;

  return (
    <ScreenLayout
      heading={null}
      footer={
        <div className="flex flex-col gap-2">
          {retryable && <PrimaryButton onClick={() => session.retry()}>Попробовать ещё раз</PrimaryButton>}
          <OutlineButton onClick={() => session.backToUpload()}>Изменить фото</OutlineButton>
        </div>
      }
    >
      <div className="flex flex-col items-center gap-5 text-center animate-rise">
        <span className="flex h-[clamp(56px,18vw,80px)] w-[clamp(56px,18vw,80px)] items-center justify-center rounded-full border border-danger/25 bg-danger/8">
          <svg viewBox="0 0 32 32" className="h-1/2 w-1/2 text-danger" fill="none" aria-hidden>
            <circle cx="16" cy="16" r="12" stroke="currentColor" strokeWidth="1.6" />
            <path d="M16 9.5v8" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
            <circle cx="16" cy="22" r="1.2" fill="currentColor" />
          </svg>
        </span>

        <div>
          <h2 className="display-title text-[clamp(24px,7vw,30px)] leading-none">Не получилось</h2>
          <p className="mx-auto mt-3 max-w-[32ch] text-[clamp(12px,3.6vw,14px)] leading-relaxed text-muted">
            {error?.message ?? "Произошла неизвестная ошибка."}
          </p>
          {error?.code && <p className="mt-3 text-[11px] uppercase tracking-[0.08em] text-faint">{error.code}</p>}
        </div>
      </div>
    </ScreenLayout>
  );
}
