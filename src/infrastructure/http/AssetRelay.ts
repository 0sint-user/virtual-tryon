import { AppError, NetworkError, ProviderTimeoutError, ProviderUnavailableError } from "@/core/errors/AppError";
import { ILogger } from "@/core/ports/ILogger";
import { Result } from "@/core/result/Result";
import { ByteSize } from "@/core/values/ByteSize";

export interface RelayedAsset {
  readonly bytes: Uint8Array;
  readonly contentType: string;
}

export class AssetRelay {
  constructor(
    private readonly logger: ILogger,
    private readonly timeoutMs = 25000,
    private readonly maxSize: ByteSize = ByteSize.fromMegabytes(20),
  ) {}

  async fetch(target: URL, signal?: AbortSignal): Promise<Result<RelayedAsset, AppError>> {
    const timeout = AbortSignal.timeout(this.timeoutMs);
    const combined = signal ? AbortSignal.any([timeout, signal]) : timeout;

    try {
      const response = await fetch(target, { cache: "no-store", signal: combined });
      if (!response.ok) {
        return Result.err(
          new ProviderUnavailableError("Хранилище не отдало изображение.", { status: response.status }),
        );
      }

      const buffer = await response.arrayBuffer();
      const bytes = new Uint8Array(buffer);
      if (ByteSize.fromBytes(bytes.byteLength).isGreaterThan(this.maxSize)) {
        return Result.err(new ProviderUnavailableError("Изображение слишком большое для передачи."));
      }

      return Result.ok({ bytes, contentType: response.headers.get("content-type") ?? "image/png" });
    } catch (cause) {
      if (cause instanceof DOMException && cause.name === "TimeoutError") {
        this.logger.warn("Хранилище не ответило вовремя", { host: target.hostname });
        return Result.err(new ProviderTimeoutError("Хранилище не ответило вовремя."));
      }
      return Result.err(new NetworkError("Не удалось получить изображение.", { host: target.hostname }, { cause }));
    }
  }
}
