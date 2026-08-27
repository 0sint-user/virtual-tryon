import { ProviderRejectedError } from "@/core/errors/AppError";
import { GeneratedImage } from "@/core/entities/GeneratedImage";
import { TryOnJob } from "@/core/entities/TryOnJob";
import { IClock, SystemClock } from "@/core/ports/IClock";
import { ITryOnProvider, TryOnSubmitCommand } from "@/core/ports/ITryOnProvider";
import { MockConfig } from "@/infrastructure/config/AppConfig";

interface MockJobRecord {
  readonly startedAt: number;
  readonly personImageUrl: string;
  readonly productImageUrl: string;
  readonly doomed: boolean;
}

export class MockTryOnProvider implements ITryOnProvider {
  readonly name = "mock:virtual-try-on";

  private readonly jobs = new Map<string, MockJobRecord>();

  constructor(
    private readonly config: MockConfig,
    private readonly clock: IClock = new SystemClock(),
  ) {}

  async submit(command: TryOnSubmitCommand): Promise<TryOnJob> {
    const id = `mock_${this.clock.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
    this.jobs.set(id, {
      startedAt: this.clock.now(),
      personImageUrl: command.personImageUrl,
      productImageUrl: command.productImageUrl,
      doomed: Math.random() < this.config.failureRate,
    });
    return TryOnJob.queued(id, 1);
  }

  async fetchJob(jobId: string): Promise<TryOnJob> {
    const record = this.jobs.get(jobId);
    if (!record) {
      return TryOnJob.failed(jobId, new ProviderRejectedError("Демо-задача не найдена.", { jobId }).toJSON());
    }

    const elapsed = this.clock.now() - record.startedAt;
    if (elapsed < this.config.queueDelayMs) {
      return TryOnJob.queued(jobId, 1);
    }
    if (elapsed < this.config.queueDelayMs + this.config.runDurationMs) {
      return TryOnJob.running(jobId);
    }
    if (record.doomed) {
      return TryOnJob.failed(
        jobId,
        new ProviderRejectedError("Демо-режим: смоделирован отказ генерации.", { jobId }).toJSON(),
      );
    }
    return TryOnJob.succeeded(jobId, [GeneratedImage.create({ url: record.personImageUrl, contentType: "image/jpeg" })]);
  }

  async cancel(jobId: string): Promise<void> {
    this.jobs.delete(jobId);
  }
}
