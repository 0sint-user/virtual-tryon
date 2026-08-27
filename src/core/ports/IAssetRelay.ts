import { AppError } from "../errors/AppError";
import { Result } from "../result/Result";

export interface RelayedAsset {
  readonly bytes: Uint8Array;
  readonly contentType: string;
}

export interface IAssetRelay {
  readonly name: string;
  fetch(target: URL, signal?: AbortSignal): Promise<Result<RelayedAsset, AppError>>;
}
