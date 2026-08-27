export class Dimensions {
  private constructor(
    readonly width: number,
    readonly height: number,
  ) {
    if (!Number.isInteger(width) || !Number.isInteger(height) || width <= 0 || height <= 0) {
      throw new RangeError(`Недопустимые размеры: ${width}x${height}`);
    }
  }

  static of(width: number, height: number): Dimensions {
    return new Dimensions(Math.round(width), Math.round(height));
  }

  get longestEdge(): number {
    return Math.max(this.width, this.height);
  }

  get shortestEdge(): number {
    return Math.min(this.width, this.height);
  }

  get aspectRatio(): number {
    return this.width / this.height;
  }

  get megapixels(): number {
    return (this.width * this.height) / 1_000_000;
  }

  get isPortrait(): boolean {
    return this.height > this.width;
  }

  get isLandscape(): boolean {
    return this.width > this.height;
  }

  transposed(): Dimensions {
    return new Dimensions(this.height, this.width);
  }

  scaledToFit(maxEdge: number): Dimensions {
    if (this.longestEdge <= maxEdge) {
      return this;
    }
    const factor = maxEdge / this.longestEdge;
    return new Dimensions(
      Math.max(1, Math.round(this.width * factor)),
      Math.max(1, Math.round(this.height * factor)),
    );
  }

  equals(other: Dimensions): boolean {
    return this.width === other.width && this.height === other.height;
  }

  toString(): string {
    return `${this.width}×${this.height}`;
  }
}
