import { AppError, ProviderRejectedError } from "@/core/errors/AppError";
import { GeneratedImage } from "@/core/entities/GeneratedImage";
import { TryOnJob } from "@/core/entities/TryOnJob";
import { ILogger } from "@/core/ports/ILogger";
import { ITryOnProvider, TryOnSubmitCommand } from "@/core/ports/ITryOnProvider";
import { SilentLogger } from "@/infrastructure/logging/ConsoleLogger";
import { FalQueueClient, FalQueueStatus, FalTryOnResult } from "./FalQueueClient";

export class FalTryOnProvider implements ITryOnProvider {
  readonly name = "fal:google/virtual-try-on";

  constructor(
    private readonly queue: FalQueueClient,
    private readonly logger: ILogger = new SilentLogger(),
  ) {}

  async submit(command: TryOnSubmitCommand, signal?: AbortSignal): Promise<TryOnJob> {
    const acknowledgement = await this.queue.submit(
      {
        person_image_url: command.personImageUrl,
        product_image_url: command.productImageUrl,
        num_images: command.variants,
      },
      signal,
    );
    return TryOnJob.queued(acknowledgement.request_id, acknowledgement.queue_position ?? null);
  }

  async fetchJob(jobId: string, signal?: AbortSignal): Promise<TryOnJob> {
    let status: FalQueueStatus;
    try {
      status = await this.queue.status(jobId, signal);
    } catch (cause) {
      return this.asFailure(jobId, AppError.wrap(cause));
    }

    if (status.status === "IN_QUEUE") {
      return TryOnJob.queued(jobId, status.queue_position ?? null);
    }
    if (status.status === "IN_PROGRESS") {
      return TryOnJob.running(jobId);
    }
    return this.collectResult(jobId, signal);
  }

  async cancel(jobId: string, signal?: AbortSignal): Promise<void> {
    try {
      await this.queue.cancel(jobId, signal);
    } catch (cause) {
      this.logger.warn("Отмена задачи не удалась", { jobId, reason: AppError.wrap(cause).message });
    }
  }

  private async collectResult(jobId: string, signal?: AbortSignal): Promise<TryOnJob> {
    let payload: FalTryOnResult;
    try {
      payload = await this.queue.result(jobId, signal);
    } catch (cause) {
      return this.asFailure(jobId, AppError.wrap(cause));
    }

    const images = (payload.images ?? [])
      .filter((image) => typeof image?.url === "string" && image.url.length > 0)
      .map((image) =>
        GeneratedImage.create({
          url: image.url,
          contentType: image.content_type,
          width: image.width,
          height: image.height,
          fileSize: image.file_size,
        }),
      );

    if (images.length === 0) {
      return this.asFailure(
        jobId,
        new ProviderRejectedError("Модель не вернула изображение. Попробуйте другое фото.", { jobId }),
      );
    }
    return TryOnJob.succeeded(jobId, images);
  }

  private asFailure(jobId: string, error: AppError): TryOnJob {
    this.logger.error("Задача завершилась ошибкой", { jobId, code: error.code, message: error.message });
    return TryOnJob.failed(jobId, error.toJSON());
  }
}
