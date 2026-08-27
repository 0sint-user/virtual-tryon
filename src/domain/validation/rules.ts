import { AppError, PayloadTooLargeError, UnsupportedFormatError, ValidationError } from "@/core/errors/AppError";
import { ByteSize } from "@/core/values/ByteSize";
import { BinaryAsset } from "@/core/values/BinaryAsset";
import { ImageCandidate } from "./ImageCandidate";
import { ValidationRule } from "./ValidationRule";

export class SupportedFormatRule extends ValidationRule<ImageCandidate> {
  readonly name = "supported-format";

  protected check(candidate: ImageCandidate): AppError | null {
    if (candidate.mimeType.isEmpty) {
      return new UnsupportedFormatError("Не удалось определить формат файла. Выберите фото из галереи.", {
        fileName: candidate.fileName,
      });
    }
    if (!candidate.mimeType.isImage) {
      return new UnsupportedFormatError("Это не изображение. Нужен файл фотографии.", {
        mimeType: candidate.mimeType.value,
      });
    }
    if (!candidate.mimeType.isSupported) {
      return new UnsupportedFormatError(
        `Формат ${SupportedFormatRule.describe(candidate)} не поддерживается. Подойдут JPEG, PNG, HEIC, WebP.`,
        { mimeType: candidate.mimeType.value },
      );
    }
    return null;
  }

  private static describe(candidate: ImageCandidate): string {
    const segments = candidate.fileName.split(".");
    const extension = segments.length > 1 ? segments.pop()! : "";
    if (extension.length > 0 && extension.length <= 5) {
      return extension.toUpperCase();
    }
    return candidate.mimeType.subtype.toUpperCase();
  }
}

export class MaxSizeRule extends ValidationRule<ImageCandidate> {
  readonly name = "max-size";

  constructor(private readonly limit: ByteSize) {
    super();
  }

  protected check(candidate: ImageCandidate): AppError | null {
    if (candidate.size.isGreaterThan(this.limit)) {
      return new PayloadTooLargeError(
        `Файл ${candidate.size.format()} — это больше лимита ${this.limit.format()}.`,
        { limitBytes: this.limit.bytes, actualBytes: candidate.size.bytes },
      );
    }
    return null;
  }
}

export class MinSizeRule extends ValidationRule<ImageCandidate> {
  readonly name = "min-size";

  constructor(private readonly limit: ByteSize) {
    super();
  }

  protected check(candidate: ImageCandidate): AppError | null {
    if (candidate.size.isLessThan(this.limit)) {
      return new ValidationError("Файл пустой или повреждён.", { actualBytes: candidate.size.bytes });
    }
    return null;
  }
}

export class MagicNumberRule extends ValidationRule<BinaryAsset> {
  readonly name = "magic-number";

  protected check(candidate: BinaryAsset): AppError | null {
    if (!candidate.hasRecognizedImageSignature) {
      return new UnsupportedFormatError("Содержимое файла не похоже на изображение.", {
        signature: candidate.signature,
      });
    }
    return null;
  }
}
