import { AppError } from "@/core/errors/AppError";
import { IAssetRelay, RelayedAsset } from "@/core/ports/IAssetRelay";
import { ILogger } from "@/core/ports/ILogger";
import { Result } from "@/core/result/Result";

export class FallbackAssetRelay implements IAssetRelay {
  readonly name = "fallback";

  constructor(
    private readonly primary: IAssetRelay,
    private readonly secondary: IAssetRelay,
    private readonly logger: ILogger,
  ) {}

  async fetch(target: URL, signal?: AbortSignal): Promise<Result<RelayedAsset, AppError>> {
    const first = await this.primary.fetch(target, signal);
    if (first.isOk() || signal?.aborted) {
      return first;
    }

    this.logger.warn("Прямая загрузка не удалась, собираем по частям", {
      host: target.hostname,
      reason: first.unwrapErr().message,
    });
    return this.secondary.fetch(target, signal);
  }
}
