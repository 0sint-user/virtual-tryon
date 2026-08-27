import { IAssetUploader } from "@/core/ports/IAssetUploader";
import { IClock } from "@/core/ports/IClock";
import { ILogger } from "@/core/ports/ILogger";
import { ITryOnProvider } from "@/core/ports/ITryOnProvider";
import { ByteSize } from "@/core/values/ByteSize";
import { AppConfig, UploadStrategy } from "@/infrastructure/config/AppConfig";
import { DataUriAssetUploader } from "@/infrastructure/fal/DataUriAssetUploader";
import { FallbackAssetUploader } from "@/infrastructure/fal/FallbackAssetUploader";
import { FalQueueClient } from "@/infrastructure/fal/FalQueueClient";
import { FalStorageUploader } from "@/infrastructure/fal/FalStorageUploader";
import { FalTryOnProvider } from "@/infrastructure/fal/FalTryOnProvider";
import { HttpClient } from "@/infrastructure/http/HttpClient";
import { MockAssetUploader } from "@/infrastructure/mock/MockAssetUploader";
import { MockTryOnProvider } from "@/infrastructure/mock/MockTryOnProvider";

export interface ProviderBundle {
  readonly provider: ITryOnProvider;
  readonly uploader: IAssetUploader;
}

export class ProviderFactory {
  constructor(
    private readonly config: AppConfig,
    private readonly http: HttpClient,
    private readonly clock: IClock,
    private readonly logger: ILogger,
  ) {}

  create(): ProviderBundle {
    if (this.config.isMocked) {
      if (this.config.degradedToMock) {
        this.logger.warn("FAL_KEY отсутствует — включён демо-режим с заглушками");
      }
      return {
        provider: new MockTryOnProvider(this.config.mock, this.clock),
        uploader: new MockAssetUploader(),
      };
    }

    const queue = new FalQueueClient(this.config.fal, this.http, this.logger.child("fal-queue"));
    return {
      provider: new FalTryOnProvider(queue, this.logger.child("fal-provider")),
      uploader: this.createUploader(),
    };
  }

  private createUploader(): IAssetUploader {
    const inline = new DataUriAssetUploader(ByteSize.fromMegabytes(6));
    if (this.config.fal.uploadStrategy === UploadStrategy.Inline) {
      return inline;
    }

    const storage = new FalStorageUploader(this.config.fal, this.http, this.logger.child("fal-storage"));
    if (this.config.fal.uploadStrategy === UploadStrategy.Storage) {
      return storage;
    }
    return new FallbackAssetUploader(storage, inline, this.logger.child("uploader"));
  }
}
