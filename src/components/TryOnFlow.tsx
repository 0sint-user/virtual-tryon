"use client";

import { SessionPhase, SessionPhasePolicy } from "@/client/session/SessionPhase";
import { useSession } from "@/client/react/SessionProvider";
import { IntroScreen } from "@/components/screens/IntroScreen";
import { UploadScreen } from "@/components/screens/UploadScreen";
import { ProcessingScreen } from "@/components/screens/ProcessingScreen";
import { ResultScreen } from "@/components/screens/ResultScreen";
import { FailureScreen } from "@/components/screens/FailureScreen";
import { StepIndicator } from "@/components/ui/StepIndicator";

export function TryOnFlow() {
  const { session, state } = useSession();

  const screens: Record<SessionPhase, React.ReactNode> = {
    [SessionPhase.Intro]: <IntroScreen onStart={() => session.begin()} />,
    [SessionPhase.Upload]: <UploadScreen session={session} state={state} />,
    [SessionPhase.Processing]: <ProcessingScreen session={session} state={state} />,
    [SessionPhase.Result]: <ResultScreen session={session} state={state} />,
    [SessionPhase.Failure]: <FailureScreen session={session} state={state} />,
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <header className="flex items-center justify-between gap-4 pb-6">
        <span className="flex items-center gap-2 text-[14px] font-semibold tracking-[-0.01em]">
          <span className="flex h-7 w-7 items-center justify-center rounded-[9px] accent-gradient">
            <svg viewBox="0 0 20 20" className="h-4 w-4 text-white" fill="none" aria-hidden>
              <path d="M7 3.5 4 5.2l1.2 2.7L6.4 7.3V16h7.2V7.3l1.2.6L16 5.2 13 3.5a3 3 0 0 1-6 0Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
            </svg>
          </span>
          Примерочная
        </span>
        <div className="flex items-center gap-3">
          {state.runtime?.mocked && (
            <span className="rounded-full border border-hairline bg-white/5 px-2.5 py-1 text-[11px] font-medium text-ink-muted">
              демо
            </span>
          )}
          {SessionPhasePolicy.allowsBack(state.phase) && <StepIndicator phase={state.phase} />}
        </div>
      </header>

      <div key={state.phase} className="flex min-h-0 flex-1 flex-col animate-rise">{screens[state.phase]}</div>
    </div>
  );
}
