export const SessionPhase = {
  Intro: "intro",
  Upload: "upload",
  Processing: "processing",
  Result: "result",
  Failure: "failure",
} as const;

export type SessionPhase = (typeof SessionPhase)[keyof typeof SessionPhase];

export class SessionPhasePolicy {
  private static readonly order: readonly SessionPhase[] = [
    SessionPhase.Intro,
    SessionPhase.Upload,
    SessionPhase.Processing,
    SessionPhase.Result,
  ];

  static stepIndex(phase: SessionPhase): number {
    const index = SessionPhasePolicy.order.indexOf(phase);
    return index === -1 ? SessionPhasePolicy.order.length - 1 : index;
  }

  static totalSteps(): number {
    return SessionPhasePolicy.order.length;
  }

  static allowsBack(phase: SessionPhase): boolean {
    return phase === SessionPhase.Upload || phase === SessionPhase.Result || phase === SessionPhase.Failure;
  }
}
