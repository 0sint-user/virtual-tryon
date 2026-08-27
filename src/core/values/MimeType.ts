import { UnsupportedFormatError } from "../errors/AppError";

export class MimeType {
  private static readonly heicTypes = new Set(["image/heic", "image/heif", "image/heic-sequence", "image/heif-sequence"]);

  private static readonly rasterTypes = new Set([
    "image/jpeg",
    "image/jpg",
    "image/png",
    "image/webp",
    "image/gif",
    "image/bmp",
    "image/avif",
  ]);

  private constructor(readonly value: string) {}

  static parse(raw: string | null | undefined): MimeType {
    const [declared = ""] = (raw ?? "").split(";");
    const normalized = declared.trim().toLowerCase();
    return new MimeType(normalized);
  }

  static jpeg(): MimeType {
    return new MimeType("image/jpeg");
  }

  static fromFileName(fileName: string): MimeType {
    const extension = fileName.toLowerCase().split(".").pop() ?? "";
    const byExtension: Record<string, string> = {
      heic: "image/heic",
      heif: "image/heif",
      jpg: "image/jpeg",
      jpeg: "image/jpeg",
      png: "image/png",
      webp: "image/webp",
      avif: "image/avif",
      gif: "image/gif",
      bmp: "image/bmp",
    };
    return new MimeType(byExtension[extension] ?? "");
  }

  get isEmpty(): boolean {
    return this.value.length === 0;
  }

  get subtype(): string {
    return this.value.split("/")[1] ?? this.value;
  }

  get isHeic(): boolean {
    return MimeType.heicTypes.has(this.value);
  }

  get isImage(): boolean {
    return this.value.startsWith("image/");
  }

  get isBrowserDecodable(): boolean {
    return MimeType.rasterTypes.has(this.value);
  }

  get isSupported(): boolean {
    return this.isHeic || this.isBrowserDecodable;
  }

  get extension(): string {
    const byType: Record<string, string> = {
      "image/jpeg": "jpg",
      "image/jpg": "jpg",
      "image/png": "png",
      "image/webp": "webp",
      "image/avif": "avif",
      "image/gif": "gif",
      "image/bmp": "bmp",
      "image/heic": "heic",
      "image/heif": "heif",
    };
    return byType[this.value] ?? "bin";
  }

  assertSupported(): void {
    if (!this.isSupported) {
      throw new UnsupportedFormatError(
        this.isEmpty ? "Не удалось определить формат файла" : `Формат ${this.value} не поддерживается`,
        { mimeType: this.value },
      );
    }
  }

  equals(other: MimeType): boolean {
    return this.value === other.value;
  }

  toString(): string {
    return this.value;
  }
}
