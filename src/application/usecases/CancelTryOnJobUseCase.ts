import { AppError } from "@/core/errors/AppError";
import { ITryOnProvider } from "@/core/ports/ITryOnProvider";
import { Result } from "@/core/result/Result";

export class CancelTryOnJobUseCase {
  constructor(private readonly provider: ITryOnProvider) {}

  async execute(jobId: string, signal?: AbortSignal): Promise<Result<true, AppError>> {
    try {
      await this.provider.cancel(jobId, signal);
      return Result.ok(true);
    } catch (cause) {
      return Result.err(AppError.wrap(cause));
    }
  }
}
