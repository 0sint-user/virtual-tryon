import { SessionPhase, SessionPhasePolicy } from "@/client/session/SessionPhase";

export function StepIndicator({ phase }: { phase: SessionPhase }) {
  const total = SessionPhasePolicy.totalSteps();
  const active = SessionPhasePolicy.stepIndex(phase);

  return (
    <div className="flex items-center gap-1.5" role="progressbar" aria-valuemin={1} aria-valuemax={total} aria-valuenow={active + 1}>
      {Array.from({ length: total }, (_, index) => (
        <span
          key={index}
          className={`h-1 rounded-full transition-all duration-500 ${
            index === active ? "w-7 accent-gradient" : index < active ? "w-3 bg-accent-soft/60" : "w-3 bg-white/12"
          }`}
        />
      ))}
    </div>
  );
}
