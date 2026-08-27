import { AppError, NetworkError, ProviderUnavailableError } from "@/core/errors/AppError";
import { IAssetRelay, RelayedAsset } from "@/core/ports/IAssetRelay";
import { IHttpRangeTransport } from "@/core/ports/IHttpRangeTransport";
import { ILogger } from "@/core/ports/ILogger";
import { Result } from "@/core/result/Result";
import { ByteRange, RangePlanner } from "@/core/values/ByteRange";
import { ByteSize } from "@/core/values/ByteSize";
import { ConcurrencyLimiter } from "./ConcurrencyLimiter";

export interface ChunkedRelayOptions {
  readonly chunkSize: number;
  readonly concurrency: number;
  readonly chunkTimeoutMs: number;
  readonly chunkAttempts: number;
  readonly maxSize: ByteSize;
}

export class ChunkedAssetRelay implements IAssetRelay {
  readonly name = "chunked";

  private readonly planner: RangePlanner;

  constructor(
    private readonly transport: IHttpRangeTransport,
    private readonly logger: ILogger,
    private readonly options: ChunkedRelayOptions,
  ) {
    this.planner = new RangePlanner(options.chunkSize);
  }

  async fetch(target: URL, signal?: AbortSignal): Promise<Result<RelayedAsset, AppError>> {
    const probe = await this.transport.probe(target, this.options.chunkTimeoutMs, signal);
    if (!probe) {
      return Result.err(new ProviderUnavailableError("Хранилище не ответило на запрос заголовков."));
    }
    if (!probe.supportsRanges || probe.size === 0) {
      return Result.err(new ProviderUnavailableError("Хранилище не поддерживает частичную загрузку."));
    }
    if (ByteSize.fromBytes(probe.size).isGreaterThan(this.options.maxSize)) {
      return Result.err(new ProviderUnavailableError("Изображение слишком большое для передачи."));
    }

    const ranges = this.planner.plan(probe.size);
    const limiter = new ConcurrencyLimiter(this.options.concurrency);
    const startedAt = Date.now();

    try {
      const parts = await limiter.map(ranges, (range) => this.loadRange(target, range, signal));
      const bytes = this.merge(parts, probe.size);
      this.logger.info("Изображение собрано по частям", {
        host: target.hostname,
        chunks: ranges.length,
        size: ByteSize.fromBytes(bytes.byteLength).format(),
        elapsedMs: Date.now() - startedAt,
      });
      return Result.ok(RelayedAsset.of(bytes, probe.contentType));
    } catch (cause) {
      const error = AppError.wrap(cause);
      this.logger.warn("Сборка по частям не удалась", { host: target.hostname, message: error.message });
      return Result.err(error);
    }
  }

  private async loadRange(target: URL, range: ByteRange, signal?: AbortSignal): Promise<Uint8Array> {
    let lastError: AppError = new NetworkError("Кусок не загрузился.", { range: range.header });

    for (let attempt = 1; attempt <= this.options.chunkAttempts; attempt += 1) {
      try {
        const response = await this.transport.fetchRange(target, range, this.options.chunkTimeoutMs, signal);
        if (response.status !== 206 && response.status !== 200) {
          lastError = new ProviderUnavailableError("Хранилище отклонило частичный запрос.", {
            status: response.status,
            range: range.header,
          });
          continue;
        }
        if (response.bytes.byteLength !== range.length) {
          lastError = new NetworkError("Кусок пришёл неполным.", {
            range: range.header,
            expected: range.length,
            received: response.bytes.byteLength,
          });
          continue;
        }
        return response.bytes;
      } catch (cause) {
        lastError = AppError.wrap(cause);
      }
    }
    throw lastError;
  }

  private merge(parts: readonly Uint8Array[], totalSize: number): Uint8Array {
    const merged = new Uint8Array(totalSize);
    let offset = 0;
    for (const part of parts) {
      merged.set(part, offset);
      offset += part.byteLength;
    }
    return merged;
  }
}
