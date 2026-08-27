"use client";

import type { ReactNode } from "react";
import { SessionPhase } from "@/client/session/SessionPhase";
import { useSession } from "@/client/react/SessionProvider";
import { IntroScreen } from "@/components/screens/IntroScreen";
import { UploadScreen } from "@/components/screens/UploadScreen";
import { ProcessingScreen } from "@/components/screens/ProcessingScreen";
import { ResultScreen } from "@/components/screens/ResultScreen";
import { FailureScreen } from "@/components/screens/FailureScreen";
import { AppHeader } from "@/components/ui/AppHeader";

export function TryOnFlow() {
  const { session, state } = useSession();

  const screens: Record<SessionPhase, ReactNode> = {
    [SessionPhase.Intro]: <IntroScreen onStart={() => session.begin()} />,
    [SessionPhase.Upload]: <UploadScreen session={session} state={state} />,
    [SessionPhase.Processing]: <ProcessingScreen session={session} state={state} />,
    [SessionPhase.Result]: <ResultScreen session={session} state={state} />,
    [SessionPhase.Failure]: <FailureScreen session={session} state={state} />,
  };

  const backHandlers: Record<SessionPhase, (() => void) | null> = {
    [SessionPhase.Intro]: null,
    [SessionPhase.Upload]: () => session.toIntro(),
    [SessionPhase.Processing]: () => session.cancel(),
    [SessionPhase.Result]: () => session.backToUpload(),
    [SessionPhase.Failure]: () => session.backToUpload(),
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <AppHeader
        onBack={backHandlers[state.phase]}
        onRestart={() => session.restart()}
        demo={state.runtime?.mocked ?? false}
      />
      <div key={state.phase} className="flex min-h-0 flex-1 flex-col pt-4 animate-rise">
        {screens[state.phase]}
      </div>
    </div>
  );
}
