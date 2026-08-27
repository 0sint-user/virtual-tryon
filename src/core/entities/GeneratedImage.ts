import { ByteSize } from "../values/ByteSize";
import { Dimensions } from "../values/Dimensions";
import { MimeType } from "../values/MimeType";

export class GeneratedImage {
  private constructor(
    readonly url: string,
    readonly mimeType: MimeType,
    readonly dimensions: Dimensions | null,
    readonly size: ByteSize | null,
  ) {}

  static create(input: {
    url: string;
    contentType?: string | null;
    width?: number | null;
    height?: number | null;
    fileSize?: number | null;
  }): GeneratedImage {
    const hasDimensions = Boolean(input.width && input.height);
    return new GeneratedImage(
      input.url,
      MimeType.parse(input.contentType ?? "image/png"),
      hasDimensions ? Dimensions.of(input.width!, input.height!) : null,
      typeof input.fileSize === "number" ? ByteSize.fromBytes(input.fileSize) : null,
    );
  }

  get aspectRatio(): number | null {
    return this.dimensions?.aspectRatio ?? null;
  }

  toJSON() {
    return {
      url: this.url,
      contentType: this.mimeType.value,
      width: this.dimensions?.width ?? null,
      height: this.dimensions?.height ?? null,
      fileSize: this.size?.bytes ?? null,
    };
  }
}
