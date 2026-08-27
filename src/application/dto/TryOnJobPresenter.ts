import { JobStatus } from "@/core/entities/JobStatus";
import { TryOnJob } from "@/core/entities/TryOnJob";
import { JobPolicyConfig } from "@/infrastructure/config/AppConfig";
import { JobDto } from "./contract";

export class TryOnJobPresenter {
  constructor(private readonly jobPolicy: JobPolicyConfig) {}

  present(job: TryOnJob): JobDto {
    return {
      id: job.id,
      status: job.status,
      queuePosition: job.queuePosition,
      images: job.images.map((image) => image.toJSON()),
      error: job.error,
      pollAfterMs: this.pollAfter(job),
    };
  }

  private pollAfter(job: TryOnJob): number {
    if (job.isTerminal) {
      return 0;
    }
    if (job.status === JobStatus.Queued) {
      return this.jobPolicy.maxPollIntervalMs;
    }
    return this.jobPolicy.pollIntervalMs;
  }
}
