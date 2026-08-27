import { PayloadTooLargeError } from "@/core/errors/AppError";
import { IAssetUploader } from "@/core/ports/IAssetUploader";
import { BinaryAsset } from "@/core/values/BinaryAsset";
import { ByteSize } from "@/core/values/ByteSize";

export class DataUriAssetUploader implements IAssetUploader {
  private static readonly base64Overhead = 4 / 3;

  constructor(private readonly maxEncodedSize: ByteSize = ByteSize.fromMegabytes(6)) {}

  async upload(asset: BinaryAsset): Promise<string> {
    const encodedSize = ByteSize.fromBytes(Math.ceil(asset.size.bytes * DataUriAssetUploader.base64Overhead));
    if (encodedSize.isGreaterThan(this.maxEncodedSize)) {
      throw new PayloadTooLargeError(
        `Фото ${asset.size.format()} слишком большое для прямой отправки.`,
        { encodedBytes: encodedSize.bytes, limitBytes: this.maxEncodedSize.bytes },
      );
    }
    return `data:${asset.mimeType.value};base64,${Buffer.from(asset.bytes).toString("base64")}`;
  }
}
