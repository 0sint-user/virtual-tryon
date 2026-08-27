import { AppError } from "@/core/errors/AppError";
import { IAssetUploader } from "@/core/ports/IAssetUploader";
import { ILogger } from "@/core/ports/ILogger";
import { BinaryAsset } from "@/core/values/BinaryAsset";

export class FallbackAssetUploader implements IAssetUploader {
  constructor(
    private readonly primary: IAssetUploader,
    private readonly secondary: IAssetUploader,
    private readonly logger: ILogger,
  ) {}

  async upload(asset: BinaryAsset, signal?: AbortSignal): Promise<string> {
    try {
      return await this.primary.upload(asset, signal);
    } catch (cause) {
      const error = AppError.wrap(cause);
      if (signal?.aborted) {
        throw error;
      }
      this.logger.warn("Основной загрузчик недоступен, переключаемся на запасной", {
        code: error.code,
        message: error.message,
      });
      return this.secondary.upload(asset, signal);
    }
  }
}
