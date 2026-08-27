import { ImageDecodeError } from "@/core/errors/AppError";
import { Dimensions } from "@/core/values/Dimensions";
import { DecodedImage, DrawableSource } from "./DecodedImage";
import { OrientationTransform } from "./OrientationTransform";

export class CanvasRenderer {
  private static readonly stepFactor = 0.5;

  render(decoded: DecodedImage, orientation: OrientationTransform, maxEdge: number): HTMLCanvasElement {
    const effective = decoded.orientationAlreadyApplied ? OrientationTransform.identity() : orientation;
    const oriented = effective.resolve(decoded.dimensions);
    const target = oriented.scaledToFit(maxEdge);
    const drawing = effective.drawingSize(target);

    const source = this.progressivelyDownscale(decoded.source, decoded.dimensions, drawing);
    const canvas = this.createCanvas(target);
    const context = this.contextOf(canvas);

    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = "high";
    effective.applyTo(context, drawing);
    context.drawImage(source, 0, 0, drawing.width, drawing.height);

    if (source !== decoded.source && source instanceof HTMLCanvasElement) {
      this.release(source);
    }
    return canvas;
  }

  private progressivelyDownscale(
    source: DrawableSource,
    sourceSize: Dimensions,
    drawing: Dimensions,
  ): DrawableSource | HTMLCanvasElement {
    let current: DrawableSource | HTMLCanvasElement = source;
    let currentSize = sourceSize;

    while (currentSize.width * CanvasRenderer.stepFactor > drawing.width) {
      const next = Dimensions.of(
        Math.max(drawing.width, Math.round(currentSize.width * CanvasRenderer.stepFactor)),
        Math.max(drawing.height, Math.round(currentSize.height * CanvasRenderer.stepFactor)),
      );
      const canvas = this.createCanvas(next);
      const context = this.contextOf(canvas);
      context.imageSmoothingEnabled = true;
      context.imageSmoothingQuality = "high";
      context.drawImage(current, 0, 0, next.width, next.height);
      if (current !== source && current instanceof HTMLCanvasElement) {
        this.release(current);
      }
      current = canvas;
      currentSize = next;
    }
    return current;
  }

  private createCanvas(size: Dimensions): HTMLCanvasElement {
    const canvas = document.createElement("canvas");
    canvas.width = size.width;
    canvas.height = size.height;
    return canvas;
  }

  private contextOf(canvas: HTMLCanvasElement): CanvasRenderingContext2D {
    const context = canvas.getContext("2d", { alpha: false });
    if (!context) {
      throw new ImageDecodeError("Браузер не дал доступ к canvas для обработки фото.");
    }
    return context;
  }

  release(canvas: HTMLCanvasElement): void {
    canvas.width = 0;
    canvas.height = 0;
  }
}
