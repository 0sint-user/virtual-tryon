import { Dimensions } from "@/core/values/Dimensions";

export type DrawableSource = ImageBitmap | HTMLImageElement;

export class DecodedImage {
  private disposed = false;

  constructor(
    readonly source: DrawableSource,
    readonly dimensions: Dimensions,
    readonly orientationAlreadyApplied: boolean,
  ) {}

  dispose(): void {
    if (this.disposed) {
      return;
    }
    this.disposed = true;
    if (typeof ImageBitmap !== "undefined" && this.source instanceof ImageBitmap) {
      this.source.close();
      return;
    }
    if (this.source instanceof HTMLImageElement && this.source.src.startsWith("blob:")) {
      URL.revokeObjectURL(this.source.src);
    }
  }
}
