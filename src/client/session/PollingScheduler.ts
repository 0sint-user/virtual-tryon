export class PollingScheduler {
  private timer: ReturnType<typeof setTimeout> | null = null;

  private stopped = false;

  constructor(
    private readonly minIntervalMs = 1200,
    private readonly maxIntervalMs = 4000,
  ) {}

  schedule(delayMs: number, task: () => void): void {
    if (this.stopped) {
      return;
    }
    this.clear();
    const bounded = Math.min(this.maxIntervalMs, Math.max(this.minIntervalMs, delayMs));
    this.timer = setTimeout(task, bounded);
  }

  clear(): void {
    if (this.timer !== null) {
      clearTimeout(this.timer);
      this.timer = null;
    }
  }

  stop(): void {
    this.stopped = true;
    this.clear();
  }

  resume(): void {
    this.stopped = false;
  }
}
