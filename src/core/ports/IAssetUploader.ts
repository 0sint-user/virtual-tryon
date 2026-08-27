import { BinaryAsset } from "../values/BinaryAsset";

export interface IAssetUploader {
  upload(asset: BinaryAsset, signal?: AbortSignal): Promise<string>;
}
