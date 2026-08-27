export class ByteSize {
  private constructor(readonly bytes: number) {
    if (!Number.isFinite(bytes) || bytes < 0) {
      throw new RangeError(`Недопустимый размер: ${bytes}`);
    }
  }

  static fromBytes(bytes: number): ByteSize {
    return new ByteSize(Math.round(bytes));
  }

  static fromKilobytes(kilobytes: number): ByteSize {
    return new ByteSize(Math.round(kilobytes * 1024));
  }

  static fromMegabytes(megabytes: number): ByteSize {
    return new ByteSize(Math.round(megabytes * 1024 * 1024));
  }

  static readonly zero = new ByteSize(0);

  get kilobytes(): number {
    return this.bytes / 1024;
  }

  get megabytes(): number {
    return this.bytes / (1024 * 1024);
  }

  isGreaterThan(other: ByteSize): boolean {
    return this.bytes > other.bytes;
  }

  isLessThan(other: ByteSize): boolean {
    return this.bytes < other.bytes;
  }

  plus(other: ByteSize): ByteSize {
    return new ByteSize(this.bytes + other.bytes);
  }

  ratioTo(other: ByteSize): number {
    return other.bytes === 0 ? 0 : this.bytes / other.bytes;
  }

  format(): string {
    if (this.bytes < 1024) {
      return `${this.bytes} Б`;
    }
    if (this.megabytes < 1) {
      return `${this.kilobytes.toFixed(0)} КБ`;
    }
    return `${this.megabytes.toFixed(1)} МБ`;
  }

  toString(): string {
    return this.format();
  }
}
