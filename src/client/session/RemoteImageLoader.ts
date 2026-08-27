import { AppError, NetworkError, ProviderTimeoutError, SerializedError } from "@/core/errors/AppError";
import { Result } from "@/core/result/Result";
import { ImageSaver } from "./ImageSaver";

export class LoadedImage {
  private released = false;

  private constructor(
    readonly objectUrl: string,
    readonly sourceUrl: string,
  ) {}

  static fromBlob(blob: Blob, sourceUrl: string): LoadedImage {
    return new LoadedImage(URL.createObjectURL(blob), sourceUrl);
  }

  release(): void {
    if (this.released) {
      return;
    }
    this.released = true;
    URL.revokeObjectURL(this.objectUrl);
  }
}

export class RemoteImageLoader {
  constructor(
    private readonly saver: ImageSaver = new ImageSaver(),
    private readonly timeoutMs = 90000,
  ) {}

  async load(sourceUrl: string, signal?: AbortSignal): Promise<Result<LoadedImage, AppError>> {
    const timeout = AbortSignal.timeout(this.timeoutMs);
    const combined = signal ? AbortSignal.any([timeout, signal]) : timeout;

    try {
      const response = await fetch(this.saver.viewUrl(sourceUrl), { cache: "no-store", signal: combined });
      if (!response.ok) {
        return Result.err(await this.describeFailure(response));
      }
      const blob = await response.blob();
      if (blob.size === 0) {
        return Result.err(new NetworkError("Изображение пришло пустым."));
      }
      return Result.ok(LoadedImage.fromBlob(blob, sourceUrl));
    } catch (cause) {
      if (cause instanceof DOMException && cause.name === "TimeoutError") {
        return Result.err(new ProviderTimeoutError("Изображение не загрузилось за отведённое время."));
      }
      return Result.err(AppError.wrap(cause));
    }
  }

  private async describeFailure(response: Response): Promise<AppError> {
    const fallback = new NetworkError("Изображение не удалось получить.", { status: response.status });
    try {
      const payload = (await response.json()) as { error?: SerializedError };
      const message = payload?.error?.message;
      return message ? new NetworkError(message, { status: response.status }) : fallback;
    } catch {
      return fallback;
    }
  }
}
