import { ImageDecodeError, UnsupportedFormatError } from "@/core/errors/AppError";
import { Dimensions } from "@/core/values/Dimensions";
import { MimeType } from "@/core/values/MimeType";
import { DecodedImage } from "./DecodedImage";

export abstract class ImageDecoder {
  abstract readonly name: string;

  abstract supports(mimeType: MimeType): boolean;

  abstract decode(blob: Blob, mimeType: MimeType): Promise<DecodedImage>;

  protected async decodeWithBitmap(blob: Blob): Promise<DecodedImage> {
    const bitmap = await createImageBitmap(blob, { imageOrientation: "none" });
    return new DecodedImage(bitmap, Dimensions.of(bitmap.width, bitmap.height), false);
  }

  protected decodeWithElement(blob: Blob): Promise<DecodedImage> {
    return new Promise((resolve, reject) => {
      const objectUrl = URL.createObjectURL(blob);
      const element = new Image();
      element.decoding = "async";
      element.onload = () => {
        const width = element.naturalWidth || element.width;
        const height = element.naturalHeight || element.height;
        if (width === 0 || height === 0) {
          URL.revokeObjectURL(objectUrl);
          reject(new ImageDecodeError("Браузер не смог прочитать изображение."));
          return;
        }
        resolve(new DecodedImage(element, Dimensions.of(width, height), true));
      };
      element.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        reject(new ImageDecodeError("Браузер не смог прочитать изображение."));
      };
      element.src = objectUrl;
    });
  }
}

export class NativeImageDecoder extends ImageDecoder {
  readonly name = "native";

  supports(mimeType: MimeType): boolean {
    return mimeType.isBrowserDecodable;
  }

  async decode(blob: Blob): Promise<DecodedImage> {
    if (typeof createImageBitmap === "function") {
      try {
        return await this.decodeWithBitmap(blob);
      } catch {
        return this.decodeWithElement(blob);
      }
    }
    return this.decodeWithElement(blob);
  }
}

export class HeicImageDecoder extends ImageDecoder {
  readonly name = "heic";

  supports(mimeType: MimeType): boolean {
    return mimeType.isHeic;
  }

  async decode(blob: Blob, mimeType: MimeType): Promise<DecodedImage> {
    if (await this.browserHandlesNatively(blob)) {
      return new NativeImageDecoder().decode(blob);
    }
    const converted = await this.convert(blob, mimeType);
    const decoded = await new NativeImageDecoder().decode(converted);
    return new DecodedImage(decoded.source, decoded.dimensions, true);
  }

  private async browserHandlesNatively(blob: Blob): Promise<boolean> {
    if (typeof createImageBitmap !== "function") {
      return false;
    }
    try {
      const probe = await createImageBitmap(blob);
      probe.close();
      return true;
    } catch {
      return false;
    }
  }

  private async convert(blob: Blob, mimeType: MimeType): Promise<Blob> {
    try {
      const { heicTo } = await import("heic-to");
      return await heicTo({ blob, type: "image/jpeg", quality: 0.92 });
    } catch (cause) {
      throw new ImageDecodeError(
        "Не удалось открыть фото в формате HEIC. Сохраните его как JPEG и попробуйте снова.",
        { mimeType: mimeType.value },
        { cause },
      );
    }
  }
}

export class DecoderRegistry {
  private readonly decoders: readonly ImageDecoder[];

  constructor(decoders: readonly ImageDecoder[] = [new HeicImageDecoder(), new NativeImageDecoder()]) {
    this.decoders = decoders;
  }

  resolve(mimeType: MimeType): ImageDecoder {
    const decoder = this.decoders.find((candidate) => candidate.supports(mimeType));
    if (!decoder) {
      throw new UnsupportedFormatError(`Формат ${mimeType.value || "неизвестный"} не поддерживается.`);
    }
    return decoder;
  }
}
