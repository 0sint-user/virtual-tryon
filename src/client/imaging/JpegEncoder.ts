import { ImageDecodeError } from "@/core/errors/AppError";
import { ByteSize } from "@/core/values/ByteSize";
import { Dimensions } from "@/core/values/Dimensions";
import { CanvasRenderer } from "./CanvasRenderer";

export interface EncodedCanvas {
  readonly blob: Blob;
  readonly dimensions: Dimensions;
  readonly quality: number;
}

export class JpegEncoder {
  private static readonly qualityLadder: readonly number[] = [0.9, 0.82, 0.74, 0.66, 0.58, 0.5];

  private static readonly maxShrinkRounds = 3;

  private static readonly shrinkFactor = 0.8;

  constructor(private readonly renderer: CanvasRenderer = new CanvasRenderer()) {}

  async encode(canvas: HTMLCanvasElement, target: ByteSize): Promise<EncodedCanvas> {
    let current = canvas;
    let best: EncodedCanvas | null = null;

    for (let round = 0; round <= JpegEncoder.maxShrinkRounds; round += 1) {
      for (const quality of JpegEncoder.qualityLadder) {
        const blob = await this.toBlob(current, quality);
        const candidate: EncodedCanvas = {
          blob,
          dimensions: Dimensions.of(current.width, current.height),
          quality,
        };
        best = candidate;
        if (!ByteSize.fromBytes(blob.size).isGreaterThan(target)) {
          this.disposeIntermediate(current, canvas);
          return candidate;
        }
      }
      if (round === JpegEncoder.maxShrinkRounds) {
        break;
      }
      const shrunk = this.shrink(current);
      this.disposeIntermediate(current, canvas);
      current = shrunk;
    }

    if (!best) {
      throw new ImageDecodeError("Не удалось сжать изображение.");
    }
    this.disposeIntermediate(current, canvas);
    return best;
  }

  private shrink(canvas: HTMLCanvasElement): HTMLCanvasElement {
    const next = document.createElement("canvas");
    next.width = Math.max(256, Math.round(canvas.width * JpegEncoder.shrinkFactor));
    next.height = Math.max(256, Math.round(canvas.height * JpegEncoder.shrinkFactor));
    const context = next.getContext("2d", { alpha: false });
    if (!context) {
      throw new ImageDecodeError("Браузер не дал доступ к canvas для сжатия.");
    }
    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = "high";
    context.drawImage(canvas, 0, 0, next.width, next.height);
    return next;
  }

  private disposeIntermediate(current: HTMLCanvasElement, original: HTMLCanvasElement): void {
    if (current !== original) {
      this.renderer.release(current);
    }
  }

  private toBlob(canvas: HTMLCanvasElement, quality: number): Promise<Blob> {
    return new Promise((resolve, reject) => {
      canvas.toBlob(
        (blob) => {
          if (blob) {
            resolve(blob);
            return;
          }
          reject(new ImageDecodeError("Браузер не смог сохранить обработанное фото."));
        },
        "image/jpeg",
        quality,
      );
    });
  }
}
