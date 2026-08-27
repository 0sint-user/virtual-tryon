export const JobStatus = {
  Queued: "queued",
  Running: "running",
  Succeeded: "succeeded",
  Failed: "failed",
} as const;

export type JobStatus = (typeof JobStatus)[keyof typeof JobStatus];

export class JobStatusPolicy {
  private static readonly terminal: ReadonlySet<JobStatus> = new Set([JobStatus.Succeeded, JobStatus.Failed]);

  private static readonly transitions: Readonly<Record<JobStatus, readonly JobStatus[]>> = {
    [JobStatus.Queued]: [JobStatus.Queued, JobStatus.Running, JobStatus.Succeeded, JobStatus.Failed],
    [JobStatus.Running]: [JobStatus.Running, JobStatus.Succeeded, JobStatus.Failed],
    [JobStatus.Succeeded]: [JobStatus.Succeeded],
    [JobStatus.Failed]: [JobStatus.Failed],
  };

  static isTerminal(status: JobStatus): boolean {
    return JobStatusPolicy.terminal.has(status);
  }

  static canTransition(from: JobStatus, to: JobStatus): boolean {
    return JobStatusPolicy.transitions[from].includes(to);
  }

  static baselineProgress(status: JobStatus): number {
    const byStatus: Record<JobStatus, number> = {
      [JobStatus.Queued]: 0.08,
      [JobStatus.Running]: 0.35,
      [JobStatus.Succeeded]: 1,
      [JobStatus.Failed]: 1,
    };
    return byStatus[status];
  }
}
