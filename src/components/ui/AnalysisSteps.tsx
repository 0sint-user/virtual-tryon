import type { ReactNode } from "react";

export const StepState = {
  Pending: "pending",
  Active: "active",
  Done: "done",
} as const;

export type StepState = (typeof StepState)[keyof typeof StepState];

export interface AnalysisStep {
  readonly title: string;
  readonly icon: ReactNode;
}

export function AnalysisSteps({ steps, progress }: { steps: readonly AnalysisStep[]; progress: number }) {
  const perStep = 1 / steps.length;

  const stateOf = (index: number): StepState => {
    if (progress >= perStep * (index + 1)) {
      return StepState.Done;
    }
    if (progress >= perStep * index) {
      return StepState.Active;
    }
    return StepState.Pending;
  };

  return (
    <div className="grid grid-cols-4 gap-2">
      {steps.map((step, index) => (
        <StepCard key={step.title} step={step} state={stateOf(index)} />
      ))}
    </div>
  );
}

function StepCard({ step, state }: { step: AnalysisStep; state: StepState }) {
  return (
    <div
      className={`flex flex-col items-center gap-2 rounded-[16px] border bg-surface px-1.5 py-3 transition-colors duration-300 ${
        state === StepState.Pending ? "border-stroke opacity-55" : "border-stroke"
      }`}
    >
      <span className={`flex h-7 w-7 items-center justify-center ${state === StepState.Active ? "text-second" : "text-main"}`}>
        {step.icon}
      </span>
      <span className="text-center text-[10px] font-medium leading-[1.25] text-main">{step.title}</span>
      <StepStatus state={state} />
    </div>
  );
}

function StepStatus({ state }: { state: StepState }) {
  if (state === StepState.Done) {
    return (
      <svg viewBox="0 0 20 20" className="h-5 w-5" aria-hidden>
        <circle cx="10" cy="10" r="9" fill="var(--color-success)" />
        <path d="m6 10.3 2.6 2.5L14 7.6" stroke="#fff" strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (state === StepState.Active) {
    return (
      <span className="h-5 w-5 rounded-full border-2 border-stroke border-t-second animate-spin-slow" aria-hidden />
    );
  }
  return (
    <span className="flex h-5 items-center gap-[3px]" aria-hidden>
      {[0, 1, 2].map((dot) => (
        <span
          key={dot}
          className="h-[3px] w-[3px] rounded-full bg-faint animate-breathe"
          style={{ animationDelay: `${dot * 220}ms` }}
        />
      ))}
    </span>
  );
}
