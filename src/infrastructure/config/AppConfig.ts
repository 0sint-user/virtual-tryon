import { ConfigurationError } from "@/core/errors/AppError";
import { ByteSize } from "@/core/values/ByteSize";

export const ProviderMode = {
  Live: "live",
  Mock: "mock",
} as const;

export type ProviderMode = (typeof ProviderMode)[keyof typeof ProviderMode];

export const UploadStrategy = {
  Inline: "inline",
  Storage: "storage",
  Auto: "auto",
} as const;

export type UploadStrategy = (typeof UploadStrategy)[keyof typeof UploadStrategy];

interface EnvironmentSource {
  get(key: string): string | undefined;
}

class ProcessEnvironment implements EnvironmentSource {
  get(key: string): string | undefined {
    const value = process.env[key];
    return value === undefined || value.trim() === "" ? undefined : value.trim();
  }
}

class EnvironmentReader {
  constructor(private readonly source: EnvironmentSource) {}

  string(key: string, fallback: string): string {
    return this.source.get(key) ?? fallback;
  }

  optionalString(key: string): string | undefined {
    return this.source.get(key);
  }

  integer(key: string, fallback: number, bounds?: { min?: number; max?: number }): number {
    const raw = this.source.get(key);
    if (raw === undefined) {
      return fallback;
    }
    const parsed = Number.parseInt(raw, 10);
    if (!Number.isFinite(parsed)) {
      throw new ConfigurationError(`Переменная ${key} должна быть числом, получено "${raw}"`);
    }
    if (bounds?.min !== undefined && parsed < bounds.min) {
      throw new ConfigurationError(`Переменная ${key} должна быть не меньше ${bounds.min}`);
    }
    if (bounds?.max !== undefined && parsed > bounds.max) {
      throw new ConfigurationError(`Переменная ${key} должна быть не больше ${bounds.max}`);
    }
    return parsed;
  }

  boolean(key: string, fallback: boolean): boolean {
    const raw = this.source.get(key)?.toLowerCase();
    if (raw === undefined) {
      return fallback;
    }
    return raw === "1" || raw === "true" || raw === "yes" || raw === "on";
  }
}

export class FalConfig {
  private constructor(
    readonly apiKey: string | undefined,
    readonly endpointId: string,
    readonly queueBaseUrl: string,
    readonly storageInitiateUrl: string,
    readonly uploadStrategy: UploadStrategy,
    readonly storageTimeoutMs: number,
  ) {}

  static fromEnvironment(reader: EnvironmentReader): FalConfig {
    const requested = reader.string("FAL_UPLOAD_STRATEGY", UploadStrategy.Inline).toLowerCase();
    const strategy: UploadStrategy =
      requested === UploadStrategy.Storage
        ? UploadStrategy.Storage
        : requested === UploadStrategy.Auto
          ? UploadStrategy.Auto
          : UploadStrategy.Inline;

    return new FalConfig(
      reader.optionalString("FAL_KEY") ?? reader.optionalString("FAL_API_KEY"),
      reader.string("FAL_ENDPOINT_ID", "google/virtual-try-on"),
      reader.string("FAL_QUEUE_BASE_URL", "https://queue.fal.run"),
      reader.string("FAL_STORAGE_INITIATE_URL", "https://rest.alpha.fal.ai/storage/upload/initiate"),
      strategy,
      reader.integer("FAL_STORAGE_TIMEOUT_MS", 12000, { min: 2000, max: 120000 }),
    );
  }

  get hasCredentials(): boolean {
    return this.apiKey !== undefined;
  }

  requireApiKey(): string {
    if (!this.apiKey) {
      throw new ConfigurationError("FAL_KEY не задан. Добавьте ключ в переменные окружения.");
    }
    return this.apiKey;
  }

  submitUrl(): string {
    return `${this.queueBaseUrl}/${this.endpointId}`;
  }

  statusUrl(requestId: string): string {
    return `${this.queueBaseUrl}/${this.endpointId}/requests/${requestId}/status`;
  }

  resultUrl(requestId: string): string {
    return `${this.queueBaseUrl}/${this.endpointId}/requests/${requestId}`;
  }

  cancelUrl(requestId: string): string {
    return `${this.queueBaseUrl}/${this.endpointId}/requests/${requestId}/cancel`;
  }
}

export class UploadLimits {
  private constructor(
    readonly maxFileSize: ByteSize,
    readonly minFileSize: ByteSize,
    readonly maxRequestSize: ByteSize,
    readonly clientTargetSize: ByteSize,
    readonly clientMaxEdge: number,
  ) {}

  static fromEnvironment(reader: EnvironmentReader): UploadLimits {
    return new UploadLimits(
      ByteSize.fromMegabytes(reader.integer("UPLOAD_MAX_FILE_MB", 25, { min: 1, max: 100 })),
      ByteSize.fromKilobytes(1),
      ByteSize.fromMegabytes(reader.integer("UPLOAD_MAX_REQUEST_MB", 12, { min: 2, max: 100 })),
      ByteSize.fromKilobytes(reader.integer("CLIENT_TARGET_KB", 1400, { min: 200, max: 8000 })),
      reader.integer("CLIENT_MAX_EDGE_PX", 1536, { min: 512, max: 4096 }),
    );
  }
}

export class JobPolicyConfig {
  private constructor(
    readonly variants: number,
    readonly pollIntervalMs: number,
    readonly maxPollIntervalMs: number,
    readonly timeoutMs: number,
    readonly expectedDurationMs: number,
    readonly submitTimeoutMs: number,
  ) {}

  static fromEnvironment(reader: EnvironmentReader): JobPolicyConfig {
    return new JobPolicyConfig(
      reader.integer("TRYON_VARIANTS", 1, { min: 1, max: 4 }),
      reader.integer("TRYON_POLL_INTERVAL_MS", 1500, { min: 400, max: 10000 }),
      reader.integer("TRYON_MAX_POLL_INTERVAL_MS", 4000, { min: 500, max: 30000 }),
      reader.integer("TRYON_TIMEOUT_MS", 180000, { min: 10000, max: 900000 }),
      reader.integer("TRYON_EXPECTED_DURATION_MS", 26000, { min: 3000, max: 600000 }),
      reader.integer("TRYON_SUBMIT_TIMEOUT_MS", 60000, { min: 5000, max: 300000 }),
    );
  }
}

export const RelayStrategy = {
  Auto: "auto",
  Direct: "direct",
  Chunked: "chunked",
} as const;

export type RelayStrategy = (typeof RelayStrategy)[keyof typeof RelayStrategy];

export class AssetRelayConfig {
  private constructor(
    readonly strategy: RelayStrategy,
    readonly chunkSize: number,
    readonly concurrency: number,
    readonly chunkTimeoutMs: number,
    readonly chunkAttempts: number,
    readonly directTimeoutMs: number,
    readonly maxSize: ByteSize,
  ) {}

  static fromEnvironment(reader: EnvironmentReader): AssetRelayConfig {
    const requested = reader.string("ASSET_RELAY_STRATEGY", RelayStrategy.Auto).toLowerCase();
    const strategy: RelayStrategy =
      requested === RelayStrategy.Direct
        ? RelayStrategy.Direct
        : requested === RelayStrategy.Chunked
          ? RelayStrategy.Chunked
          : RelayStrategy.Auto;

    return new AssetRelayConfig(
      strategy,
      reader.integer("ASSET_RELAY_CHUNK_KB", 16, { min: 4, max: 1024 }) * 1024,
      reader.integer("ASSET_RELAY_CONCURRENCY", 2, { min: 1, max: 16 }),
      reader.integer("ASSET_RELAY_CHUNK_TIMEOUT_MS", 12000, { min: 2000, max: 60000 }),
      reader.integer("ASSET_RELAY_CHUNK_ATTEMPTS", 3, { min: 1, max: 6 }),
      reader.integer("ASSET_RELAY_DIRECT_TIMEOUT_MS", 9000, { min: 2000, max: 120000 }),
      ByteSize.fromMegabytes(reader.integer("ASSET_RELAY_MAX_MB", 20, { min: 1, max: 100 })),
    );
  }
}

export class MockConfig {
  private constructor(
    readonly queueDelayMs: number,
    readonly runDurationMs: number,
    readonly failureRate: number,
  ) {}

  static fromEnvironment(reader: EnvironmentReader): MockConfig {
    return new MockConfig(
      reader.integer("MOCK_QUEUE_DELAY_MS", 2000, { min: 0, max: 60000 }),
      reader.integer("MOCK_RUN_DURATION_MS", 9000, { min: 0, max: 120000 }),
      reader.integer("MOCK_FAILURE_PERCENT", 0, { min: 0, max: 100 }) / 100,
    );
  }
}

export class AppConfig {
  private static cached: AppConfig | null = null;

  private constructor(
    readonly providerMode: ProviderMode,
    readonly fal: FalConfig,
    readonly uploads: UploadLimits,
    readonly job: JobPolicyConfig,
    readonly mock: MockConfig,
    readonly assetRelay: AssetRelayConfig,
    readonly verboseLogging: boolean,
  ) {}

  static load(source: EnvironmentSource = new ProcessEnvironment()): AppConfig {
    const reader = new EnvironmentReader(source);
    const fal = FalConfig.fromEnvironment(reader);
    const requested = reader.string("TRYON_PROVIDER", ProviderMode.Live).toLowerCase();
    const requestedMode: ProviderMode = requested === ProviderMode.Mock ? ProviderMode.Mock : ProviderMode.Live;
    const effectiveMode: ProviderMode =
      requestedMode === ProviderMode.Live && !fal.hasCredentials ? ProviderMode.Mock : requestedMode;

    return new AppConfig(
      effectiveMode,
      fal,
      UploadLimits.fromEnvironment(reader),
      JobPolicyConfig.fromEnvironment(reader),
      MockConfig.fromEnvironment(reader),
      AssetRelayConfig.fromEnvironment(reader),
      reader.boolean("VERBOSE_LOGGING", process.env.NODE_ENV !== "production"),
    );
  }

  static current(): AppConfig {
    AppConfig.cached ??= AppConfig.load();
    return AppConfig.cached;
  }

  static reset(): void {
    AppConfig.cached = null;
  }

  get isMocked(): boolean {
    return this.providerMode === ProviderMode.Mock;
  }

  get degradedToMock(): boolean {
    return this.isMocked && !this.fal.hasCredentials;
  }
}
