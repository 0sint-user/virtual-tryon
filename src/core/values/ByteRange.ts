export class ByteRange {
  private constructor(
    readonly start: number,
    readonly endInclusive: number,
  ) {
    if (start < 0 || endInclusive < start) {
      throw new RangeError(`Недопустимый диапазон: ${start}-${endInclusive}`);
    }
  }

  static of(start: number, endInclusive: number): ByteRange {
    return new ByteRange(start, endInclusive);
  }

  get length(): number {
    return this.endInclusive - this.start + 1;
  }

  get header(): string {
    return `bytes=${this.start}-${this.endInclusive}`;
  }

  toString(): string {
    return this.header;
  }
}

export class RangePlanner {
  constructor(private readonly chunkSize: number) {
    if (chunkSize <= 0) {
      throw new RangeError(`Размер куска должен быть положительным: ${chunkSize}`);
    }
  }

  plan(totalSize: number): readonly ByteRange[] {
    const ranges: ByteRange[] = [];
    for (let start = 0; start < totalSize; start += this.chunkSize) {
      ranges.push(ByteRange.of(start, Math.min(start + this.chunkSize, totalSize) - 1));
    }
    return ranges;
  }
}
