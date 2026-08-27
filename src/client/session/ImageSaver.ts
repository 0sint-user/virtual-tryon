import { AppError, NetworkError } from "@/core/errors/AppError";

export const SaveOutcome = {
  Shared: "shared",
  Downloaded: "downloaded",
  Dismissed: "dismissed",
} as const;

export type SaveOutcome = (typeof SaveOutcome)[keyof typeof SaveOutcome];

export class ImageSaver {
  constructor(private readonly fileName = "virtual-tryon.jpg") {}

  private static isInlineData(url: string): boolean {
    return url.startsWith("data:") || url.startsWith("blob:");
  }

  viewUrl(remoteUrl: string): string {
    return ImageSaver.isInlineData(remoteUrl) ? remoteUrl : `/api/asset?url=${encodeURIComponent(remoteUrl)}`;
  }

  downloadUrl(remoteUrl: string): string {
    return ImageSaver.isInlineData(remoteUrl)
      ? remoteUrl
      : `/api/asset?url=${encodeURIComponent(remoteUrl)}&mode=download`;
  }

  async save(remoteUrl: string): Promise<SaveOutcome> {
    const file = await this.download(remoteUrl);
    if (await this.shareFile(file)) {
      return SaveOutcome.Shared;
    }
    this.triggerDownload(file);
    return SaveOutcome.Downloaded;
  }

  private async download(remoteUrl: string): Promise<File> {
    const response = await fetch(this.downloadUrl(remoteUrl), { cache: "no-store" }).catch((cause) => {
      throw new NetworkError("Не удалось скачать изображение.", {}, { cause });
    });
    if (!response.ok) {
      throw new NetworkError("Не удалось скачать изображение.", { status: response.status });
    }
    const blob = await response.blob();
    const type = blob.type || "image/jpeg";
    return new File([blob], this.fileName, { type });
  }

  private async shareFile(file: File): Promise<boolean> {
    const navigatorWithShare = navigator as Navigator & {
      canShare?: (data: ShareData) => boolean;
      share?: (data: ShareData) => Promise<void>;
    };
    if (!navigatorWithShare.share || !navigatorWithShare.canShare?.({ files: [file] })) {
      return false;
    }
    try {
      await navigatorWithShare.share({ files: [file], title: "Виртуальная примерка" });
      return true;
    } catch (cause) {
      const error = AppError.wrap(cause);
      if (cause instanceof DOMException && cause.name === "AbortError") {
        throw error;
      }
      return false;
    }
  }

  private triggerDownload(file: File): void {
    const objectUrl = URL.createObjectURL(file);
    const anchor = document.createElement("a");
    anchor.href = objectUrl;
    anchor.download = file.name;
    anchor.rel = "noopener";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(objectUrl), 10_000);
  }
}
