import { ImageRole } from "@/core/entities/ImageRole";
import { ByteSize } from "@/core/values/ByteSize";
import { Dimensions } from "@/core/values/Dimensions";
import { MimeType } from "@/core/values/MimeType";

export class PreparedImage {
  private revoked = false;

  private constructor(
    readonly role: ImageRole,
    readonly blob: Blob,
    readonly dimensions: Dimensions,
    readonly previewUrl: string,
    readonly originalName: string,
    readonly originalSize: ByteSize,
    readonly originalMimeType: MimeType,
    readonly quality: number,
  ) {}

  static create(input: {
    role: ImageRole;
    blob: Blob;
    dimensions: Dimensions;
    originalName: string;
    originalSize: ByteSize;
    originalMimeType: MimeType;
    quality: number;
  }): PreparedImage {
    return new PreparedImage(
      input.role,
      input.blob,
      input.dimensions,
      URL.createObjectURL(input.blob),
      input.originalName,
      input.originalSize,
      input.originalMimeType,
      input.quality,
    );
  }

  get size(): ByteSize {
    return ByteSize.fromBytes(this.blob.size);
  }

  get compressionRatio(): number {
    return this.originalSize.bytes === 0 ? 1 : this.size.ratioTo(this.originalSize);
  }

  get wasConverted(): boolean {
    return this.originalMimeType.isHeic;
  }

  get savedBytes(): ByteSize {
    const delta = this.originalSize.bytes - this.size.bytes;
    return ByteSize.fromBytes(Math.max(0, delta));
  }

  toFile(): File {
    return new File([this.blob], `${this.role}.jpg`, { type: "image/jpeg", lastModified: Date.now() });
  }

  dispose(): void {
    if (this.revoked) {
      return;
    }
    this.revoked = true;
    URL.revokeObjectURL(this.previewUrl);
  }
}
