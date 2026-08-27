import { JobStatus, JobStatusPolicy } from "@/core/entities/JobStatus";

export class ProgressEstimator {
  private value = 0;

  private startedAt: number | null = null;

  constructor(
    private readonly expectedDurationMs: number,
    private readonly ceiling = 0.94,
  ) {}

  start(now: number): void {
    this.startedAt = now;
    this.value = 0.02;
  }

  reset(): void {
    this.startedAt = null;
    this.value = 0;
  }

  complete(): number {
    this.value = 1;
    return this.value;
  }

  advance(now: number, status: JobStatus): number {
    if (JobStatusPolicy.isTerminal(status)) {
      return this.complete();
    }
    if (this.startedAt === null) {
      this.start(now);
    }

    const elapsed = now - (this.startedAt ?? now);
    const saturating = 1 - Math.exp(-elapsed / this.expectedDurationMs);
    const target = Math.min(this.ceiling, Math.max(JobStatusPolicy.baselineProgress(status), saturating * this.ceiling));
    this.value = Math.max(this.value, target);
    return this.value;
  }

  get current(): number {
    return this.value;
  }
}
