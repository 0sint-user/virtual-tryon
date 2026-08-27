import { AppError, UploadError } from "@/core/errors/AppError";
import { IAssetUploader } from "@/core/ports/IAssetUploader";
import { ILogger } from "@/core/ports/ILogger";
import { BinaryAsset } from "@/core/values/BinaryAsset";
import { FalConfig } from "@/infrastructure/config/AppConfig";
import { HttpClient } from "@/infrastructure/http/HttpClient";
import { RetryPolicy } from "@/infrastructure/http/RetryPolicy";
import { SilentLogger } from "@/infrastructure/logging/ConsoleLogger";

interface InitiateUploadResponse {
  file_url?: string;
  upload_url?: string;
}

export class FalStorageUploader implements IAssetUploader {
  constructor(
    private readonly config: FalConfig,
    private readonly http: HttpClient,
    private readonly logger: ILogger = new SilentLogger(),
  ) {}

  async upload(asset: BinaryAsset, signal?: AbortSignal): Promise<string> {
    const ticket = await this.initiate(asset, signal);
    await this.transfer(ticket.uploadUrl, asset, signal);
    this.logger.info("Файл загружен в хранилище", { fileName: asset.fileName, size: asset.size.format() });
    return ticket.fileUrl;
  }

  private async initiate(asset: BinaryAsset, signal?: AbortSignal): Promise<{ fileUrl: string; uploadUrl: string }> {
    const response = await this.http.send({
      method: "POST",
      url: `${this.config.storageInitiateUrl}?storage_type=fal-cdn-v3`,
      headers: {
        Authorization: `Key ${this.config.requireApiKey()}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ content_type: asset.mimeType.value, file_name: asset.fileName }),
      timeoutMs: this.config.storageTimeoutMs,
      signal,
      retryPolicy: RetryPolicy.of(2, 400, 1500),
    });

    const payload = response.json<InitiateUploadResponse>();
    if (!payload.file_url || !payload.upload_url) {
      throw new UploadError("Хранилище не выдало ссылку для загрузки.", { payload });
    }
    return { fileUrl: payload.file_url, uploadUrl: payload.upload_url };
  }

  private async transfer(uploadUrl: string, asset: BinaryAsset, signal?: AbortSignal): Promise<void> {
    try {
      await this.http.send({
        method: "PUT",
        url: uploadUrl,
        headers: { "Content-Type": asset.mimeType.value },
        body: asset.toBlob(),
        timeoutMs: this.config.storageTimeoutMs,
        signal,
        retryPolicy: RetryPolicy.of(2, 600, 3000),
      });
    } catch (cause) {
      const error = AppError.wrap(cause);
      throw new UploadError("Не удалось передать фото в хранилище.", { fileName: asset.fileName }, { cause: error });
    }
  }
}
