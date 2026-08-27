import { AppError, ValidationError } from "@/core/errors/AppError";
import { TryOnJob } from "@/core/entities/TryOnJob";
import { ITryOnProvider } from "@/core/ports/ITryOnProvider";
import { Result } from "@/core/result/Result";

export class GetTryOnJobUseCase {
  private static readonly idPattern = /^[A-Za-z0-9_-]{6,128}$/;

  constructor(private readonly provider: ITryOnProvider) {}

  async execute(jobId: string, signal?: AbortSignal): Promise<Result<TryOnJob, AppError>> {
    if (!GetTryOnJobUseCase.idPattern.test(jobId)) {
      return Result.err(new ValidationError("Некорректный идентификатор задачи.", { jobId }));
    }
    try {
      return Result.ok(await this.provider.fetchJob(jobId, signal));
    } catch (cause) {
      return Result.err(AppError.wrap(cause));
    }
  }
}
