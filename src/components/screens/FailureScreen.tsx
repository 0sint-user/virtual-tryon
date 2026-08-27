"use client";

import { SessionState, TryOnSession } from "@/client/session/TryOnSession";
import { OutlineButton, PrimaryButton } from "@/components/ui/Buttons";

export function FailureScreen({ session, state }: { session: TryOnSession; state: SessionState }) {
  const error = state.error;
  const retryable = error?.retryable ?? true;

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-7 text-center">
      <span className="flex h-20 w-20 items-center justify-center rounded-full border border-danger/25 bg-danger/8">
        <svg viewBox="0 0 32 32" className="h-9 w-9 text-danger" fill="none" aria-hidden>
          <circle cx="16" cy="16" r="12" stroke="currentColor" strokeWidth="1.6" />
          <path d="M16 9.5v8" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
          <circle cx="16" cy="22" r="1.2" fill="currentColor" />
        </svg>
      </span>

      <div className="animate-rise">
        <h2 className="display-title text-[30px] leading-none">Не получилось</h2>
        <p className="mx-auto mt-3 max-w-[32ch] text-[14px] leading-relaxed text-muted">
          {error?.message ?? "Произошла неизвестная ошибка."}
        </p>
        {error?.code && <p className="mt-3 text-[11px] uppercase tracking-[0.08em] text-faint">{error.code}</p>}
      </div>

      <div className="flex w-full flex-col gap-2.5">
        {retryable && <PrimaryButton onClick={() => session.retry()}>Попробовать ещё раз</PrimaryButton>}
        <OutlineButton onClick={() => session.backToUpload()}>Изменить фото</OutlineButton>
      </div>
    </div>
  );
}
