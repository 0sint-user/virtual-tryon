import { CancelTryOnJobUseCase } from "@/application/usecases/CancelTryOnJobUseCase";
import { GetTryOnJobUseCase } from "@/application/usecases/GetTryOnJobUseCase";
import { SubmitTryOnUseCase } from "@/application/usecases/SubmitTryOnUseCase";
import { TryOnJobPresenter } from "@/application/dto/TryOnJobPresenter";
import { IAssetRelay } from "@/core/ports/IAssetRelay";
import { IAssetUploader } from "@/core/ports/IAssetUploader";
import { IClock, SystemClock } from "@/core/ports/IClock";
import { ILogger } from "@/core/ports/ILogger";
import { ITryOnProvider } from "@/core/ports/ITryOnProvider";
import { BinaryAsset } from "@/core/values/BinaryAsset";
import { ValidationPipeline } from "@/domain/validation/ValidationPipeline";
import { MagicNumberRule, MaxSizeRule, MinSizeRule, SupportedFormatRule } from "@/domain/validation/rules";
import { AppConfig, RelayStrategy } from "@/infrastructure/config/AppConfig";
import { ApiResponder } from "@/infrastructure/http/ApiResponder";
import { ChunkedAssetRelay } from "@/infrastructure/http/ChunkedAssetRelay";
import { DirectAssetRelay } from "@/infrastructure/http/DirectAssetRelay";
import { FallbackAssetRelay } from "@/infrastructure/http/FallbackAssetRelay";
import { IsolatedSocketTransport } from "@/infrastructure/http/IsolatedSocketTransport";
import { HttpClient } from "@/infrastructure/http/HttpClient";
import { ConsoleLogger } from "@/infrastructure/logging/ConsoleLogger";
import { ProviderFactory } from "./ProviderFactory";

class Lazy<T> {
  private value: T | undefined;

  constructor(private readonly factory: () => T) {}

  get(): T {
    this.value ??= this.factory();
    return this.value;
  }
}

export class ServiceContainer {
  private static instance: ServiceContainer | null = null;

  private readonly clockRef: Lazy<IClock>;
  private readonly loggerRef: Lazy<ILogger>;
  private readonly httpRef: Lazy<HttpClient>;
  private readonly bundleRef: Lazy<{ provider: ITryOnProvider; uploader: IAssetUploader }>;
  private readonly assetRulesRef: Lazy<ValidationPipeline<BinaryAsset>>;
  private readonly submitRef: Lazy<SubmitTryOnUseCase>;
  private readonly getJobRef: Lazy<GetTryOnJobUseCase>;
  private readonly cancelRef: Lazy<CancelTryOnJobUseCase>;
  private readonly presenterRef: Lazy<TryOnJobPresenter>;
  private readonly responderRef: Lazy<ApiResponder>;
  private readonly assetRelayRef: Lazy<IAssetRelay>;

  private constructor(readonly config: AppConfig) {
    this.clockRef = new Lazy<IClock>(() => new SystemClock());
    this.loggerRef = new Lazy<ILogger>(() => new ConsoleLogger("tryon", config.verboseLogging ? "debug" : "info"));
    this.httpRef = new Lazy(() => new HttpClient(20000, this.clock, undefined, this.logger.child("http")));
    this.bundleRef = new Lazy(() =>
      new ProviderFactory(config, this.http, this.clock, this.logger).create(),
    );
    this.assetRulesRef = new Lazy(() =>
      ValidationPipeline.of<BinaryAsset>(
        "server-asset",
        new SupportedFormatRule(),
        new MinSizeRule(config.uploads.minFileSize),
        new MaxSizeRule(config.uploads.maxFileSize),
        new MagicNumberRule(),
      ),
    );
    this.submitRef = new Lazy(
      () =>
        new SubmitTryOnUseCase(
          this.provider,
          this.uploader,
          this.assetRules,
          config.uploads,
          config.job,
          this.logger.child("submit"),
        ),
    );
    this.getJobRef = new Lazy(() => new GetTryOnJobUseCase(this.provider));
    this.cancelRef = new Lazy(() => new CancelTryOnJobUseCase(this.provider));
    this.presenterRef = new Lazy(() => new TryOnJobPresenter(config.job));
    this.responderRef = new Lazy(() => new ApiResponder(this.logger.child("api")));
    this.assetRelayRef = new Lazy<IAssetRelay>(() => {
      const relay = config.assetRelay;
      const direct = new DirectAssetRelay(relay.directTimeoutMs, relay.maxSize);
      if (relay.strategy === RelayStrategy.Direct) {
        return direct;
      }

      const chunked = new ChunkedAssetRelay(new IsolatedSocketTransport(), this.logger.child("asset-relay"), {
        chunkSize: relay.chunkSize,
        concurrency: relay.concurrency,
        chunkTimeoutMs: relay.chunkTimeoutMs,
        chunkAttempts: relay.chunkAttempts,
        maxSize: relay.maxSize,
      });

      if (relay.strategy === RelayStrategy.Chunked) {
        return chunked;
      }
      return new FallbackAssetRelay(direct, chunked, this.logger.child("asset-relay"));
    });
  }

  static current(): ServiceContainer {
    ServiceContainer.instance ??= new ServiceContainer(AppConfig.current());
    return ServiceContainer.instance;
  }

  static reset(): void {
    ServiceContainer.instance = null;
    AppConfig.reset();
  }

  get clock(): IClock {
    return this.clockRef.get();
  }

  get logger(): ILogger {
    return this.loggerRef.get();
  }

  get http(): HttpClient {
    return this.httpRef.get();
  }

  get provider(): ITryOnProvider {
    return this.bundleRef.get().provider;
  }

  get uploader(): IAssetUploader {
    return this.bundleRef.get().uploader;
  }

  get assetRules(): ValidationPipeline<BinaryAsset> {
    return this.assetRulesRef.get();
  }

  get submitTryOn(): SubmitTryOnUseCase {
    return this.submitRef.get();
  }

  get getTryOnJob(): GetTryOnJobUseCase {
    return this.getJobRef.get();
  }

  get cancelTryOnJob(): CancelTryOnJobUseCase {
    return this.cancelRef.get();
  }

  get presenter(): TryOnJobPresenter {
    return this.presenterRef.get();
  }

  get responder(): ApiResponder {
    return this.responderRef.get();
  }

  get assetRelay(): IAssetRelay {
    return this.assetRelayRef.get();
  }
}
