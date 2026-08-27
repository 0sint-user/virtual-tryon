import { ByteSize } from "@/core/values/ByteSize";
import { MimeType } from "@/core/values/MimeType";

export interface ImageCandidate {
  readonly fileName: string;
  readonly mimeType: MimeType;
  readonly size: ByteSize;
}

export class FileCandidate implements ImageCandidate {
  private constructor(
    readonly file: File,
    readonly fileName: string,
    readonly mimeType: MimeType,
    readonly size: ByteSize,
  ) {}

  static from(file: File): FileCandidate {
    const declared = MimeType.parse(file.type);
    const resolved = declared.isEmpty ? MimeType.fromFileName(file.name) : declared;
    return new FileCandidate(file, file.name, resolved, ByteSize.fromBytes(file.size));
  }
}
