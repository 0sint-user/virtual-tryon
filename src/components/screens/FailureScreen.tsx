"use client";

import { SessionState, TryOnSession } from "@/client/session/TryOnSession";
import { PrimaryButton, SecondaryButton } from "@/components/ui/Buttons";

export function FailureScreen({ session, state }: { session: TryOnSession; state: SessionState }) {
  const error = state.error;
  const retryable = error?.retryable ?? true;

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-7 text-center">
      <div className="flex h-20 w-20 items-center justify-center rounded-full border border-danger/30 bg-danger/10">
        <svg viewBox="0 0 32 32" className="h-9 w-9 text-danger" fill="none" aria-hidden>
          <circle cx="16" cy="16" r="12" stroke="currentColor" strokeWidth="1.8" />
          <path d="M16 9.5v8" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
          <circle cx="16" cy="22" r="1.3" fill="currentColor" />
        </svg>
      </div>

      <div className="animate-rise">
        <h2 className="text-[24px] font-semibold tracking-[-0.02em]">Не получилось</h2>
        <p className="mx-auto mt-2.5 max-w-[32ch] text-[15px] leading-relaxed text-ink-muted">
          {error?.message ?? "Произошла неизвестная ошибка."}
        </p>
        {error?.code && <p className="mt-3 font-mono text-[11px] tracking-wide text-ink-faint">{error.code}</p>}
      </div>

      <div className="flex w-full flex-col gap-2.5">
        {retryable && <PrimaryButton onClick={() => session.retry()}>Попробовать ещё раз</PrimaryButton>}
        <SecondaryButton onClick={() => session.backToUpload()}>Изменить фото</SecondaryButton>
      </div>
    </div>
  );
}
