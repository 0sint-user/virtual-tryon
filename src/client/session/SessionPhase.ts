export const SessionPhase = {
  Intro: "intro",
  Upload: "upload",
  Processing: "processing",
  Result: "result",
  Failure: "failure",
} as const;

export type SessionPhase = (typeof SessionPhase)[keyof typeof SessionPhase];
