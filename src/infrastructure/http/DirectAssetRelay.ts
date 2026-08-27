import { AppError, NetworkError, ProviderTimeoutError, ProviderUnavailableError } from "@/core/errors/AppError";
import { IAssetRelay, RelayedAsset } from "@/core/ports/IAssetRelay";
import { Result } from "@/core/result/Result";
import { ByteSize } from "@/core/values/ByteSize";

export class DirectAssetRelay implements IAssetRelay {
  readonly name = "direct";

  constructor(
    private readonly timeoutMs = 25000,
    private readonly maxSize: ByteSize = ByteSize.fromMegabytes(20),
  ) {}

  async fetch(target: URL, signal?: AbortSignal): Promise<Result<RelayedAsset, AppError>> {
    const timeout = AbortSignal.timeout(this.timeoutMs);
    const combined = signal ? AbortSignal.any([timeout, signal]) : timeout;

    try {
      const response = await globalThis.fetch(target, { cache: "no-store", signal: combined });
      if (!response.ok) {
        return Result.err(
          new ProviderUnavailableError("Хранилище не отдало изображение.", { status: response.status }),
        );
      }

      const bytes = new Uint8Array(await response.arrayBuffer());
      if (ByteSize.fromBytes(bytes.byteLength).isGreaterThan(this.maxSize)) {
        return Result.err(new ProviderUnavailableError("Изображение слишком большое для передачи."));
      }
      return Result.ok({ bytes, contentType: response.headers.get("content-type") ?? "image/png" });
    } catch (cause) {
      if (cause instanceof DOMException && cause.name === "TimeoutError") {
        return Result.err(new ProviderTimeoutError("Хранилище не ответило вовремя."));
      }
      return Result.err(new NetworkError("Не удалось получить изображение.", { host: target.hostname }, { cause }));
    }
  }
}
