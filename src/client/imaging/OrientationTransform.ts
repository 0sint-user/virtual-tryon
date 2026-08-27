import { Dimensions } from "@/core/values/Dimensions";

export class OrientationTransform {
  private static readonly swapped: ReadonlySet<number> = new Set([5, 6, 7, 8]);

  private constructor(readonly code: number) {}

  static identity(): OrientationTransform {
    return new OrientationTransform(1);
  }

  static fromExifCode(code: number): OrientationTransform {
    return new OrientationTransform(code >= 1 && code <= 8 ? code : 1);
  }

  get isIdentity(): boolean {
    return this.code === 1;
  }

  get swapsAxes(): boolean {
    return OrientationTransform.swapped.has(this.code);
  }

  resolve(source: Dimensions): Dimensions {
    return this.swapsAxes ? source.transposed() : source;
  }

  applyTo(context: CanvasRenderingContext2D, drawing: Dimensions): void {
    const width = drawing.width;
    const height = drawing.height;
    switch (this.code) {
      case 2:
        context.transform(-1, 0, 0, 1, width, 0);
        break;
      case 3:
        context.transform(-1, 0, 0, -1, width, height);
        break;
      case 4:
        context.transform(1, 0, 0, -1, 0, height);
        break;
      case 5:
        context.transform(0, 1, 1, 0, 0, 0);
        break;
      case 6:
        context.transform(0, 1, -1, 0, height, 0);
        break;
      case 7:
        context.transform(0, -1, -1, 0, height, width);
        break;
      case 8:
        context.transform(0, -1, 1, 0, 0, width);
        break;
      default:
        break;
    }
  }

  drawingSize(target: Dimensions): Dimensions {
    return this.swapsAxes ? target.transposed() : target;
  }
}
