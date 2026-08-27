import { AppError, RateLimitedError } from "@/core/errors/AppError";

export class RetryPolicy {
  private constructor(
    readonly maxAttempts: number,
    readonly baseDelayMs: number,
    readonly maxDelayMs: number,
  ) {}

  static standard(): RetryPolicy {
    return new RetryPolicy(3, 400, 4000);
  }

  static none(): RetryPolicy {
    return new RetryPolicy(1, 0, 0);
  }

  static of(maxAttempts: number, baseDelayMs = 400, maxDelayMs = 4000): RetryPolicy {
    return new RetryPolicy(Math.max(1, maxAttempts), baseDelayMs, maxDelayMs);
  }

  shouldRetry(error: AppError, attempt: number): boolean {
    return attempt < this.maxAttempts && error.retryable;
  }

  delayFor(error: AppError, attempt: number): number {
    if (error instanceof RateLimitedError && error.retryAfterMs > 0) {
      return Math.min(error.retryAfterMs, this.maxDelayMs);
    }
    const exponential = this.baseDelayMs * 2 ** (attempt - 1);
    const jitter = Math.random() * this.baseDelayMs;
    return Math.min(exponential + jitter, this.maxDelayMs);
  }
}
