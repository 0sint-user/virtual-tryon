import { ByteSize } from "./ByteSize";
import { MimeType } from "./MimeType";

export class BinaryAsset {
  private constructor(
    readonly bytes: Uint8Array,
    readonly mimeType: MimeType,
    readonly fileName: string,
  ) {}

  static async fromBlob(blob: Blob, fileName: string): Promise<BinaryAsset> {
    const buffer = await blob.arrayBuffer();
    const declared = MimeType.parse(blob.type);
    const resolved = declared.isEmpty ? MimeType.fromFileName(fileName) : declared;
    return new BinaryAsset(new Uint8Array(buffer), resolved, fileName);
  }

  static fromBytes(bytes: Uint8Array, mimeType: MimeType, fileName: string): BinaryAsset {
    return new BinaryAsset(bytes, mimeType, fileName);
  }

  get size(): ByteSize {
    return ByteSize.fromBytes(this.bytes.byteLength);
  }

  get signature(): string {
    return Array.from(this.bytes.subarray(0, 12))
      .map((byte) => byte.toString(16).padStart(2, "0"))
      .join("");
  }

  get isJpegBySignature(): boolean {
    return this.bytes[0] === 0xff && this.bytes[1] === 0xd8 && this.bytes[2] === 0xff;
  }

  get isPngBySignature(): boolean {
    return this.bytes[0] === 0x89 && this.bytes[1] === 0x50 && this.bytes[2] === 0x4e && this.bytes[3] === 0x47;
  }

  get isWebpBySignature(): boolean {
    return (
      this.bytes[0] === 0x52 &&
      this.bytes[1] === 0x49 &&
      this.bytes[2] === 0x46 &&
      this.bytes[3] === 0x46 &&
      this.bytes[8] === 0x57 &&
      this.bytes[9] === 0x45 &&
      this.bytes[10] === 0x42 &&
      this.bytes[11] === 0x50
    );
  }

  get isHeicBySignature(): boolean {
    const brand = String.fromCharCode(...Array.from(this.bytes.subarray(4, 12)));
    return brand.startsWith("ftyp") && /heic|heix|hevc|heim|heis|hevm|mif1|msf1/.test(brand.slice(4));
  }

  get hasRecognizedImageSignature(): boolean {
    return this.isJpegBySignature || this.isPngBySignature || this.isWebpBySignature || this.isHeicBySignature;
  }

  toArrayBuffer(): ArrayBuffer {
    return this.bytes.buffer.slice(this.bytes.byteOffset, this.bytes.byteOffset + this.bytes.byteLength) as ArrayBuffer;
  }

  toBlob(): Blob {
    return new Blob([this.toArrayBuffer()], { type: this.mimeType.value });
  }
}
