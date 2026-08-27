import { IAssetUploader } from "@/core/ports/IAssetUploader";
import { BinaryAsset } from "@/core/values/BinaryAsset";

export class MockAssetUploader implements IAssetUploader {
  async upload(asset: BinaryAsset): Promise<string> {
    const base64 = Buffer.from(asset.bytes).toString("base64");
    return `data:${asset.mimeType.value};base64,${base64}`;
  }
}
