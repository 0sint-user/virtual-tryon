import { AppError } from "../errors/AppError";
import { Result } from "../result/Result";
import { ByteSize } from "../values/ByteSize";

export class RelayedAsset {
  private constructor(
    readonly bytes: Uint8Array,
    readonly contentType: string,
  ) {}

  static of(bytes: Uint8Array, contentType: string): RelayedAsset {
    return new RelayedAsset(bytes, contentType);
  }

  get size(): ByteSize {
    return ByteSize.fromBytes(this.bytes.byteLength);
  }

  toArrayBuffer(): ArrayBuffer {
    return this.bytes.buffer.slice(
      this.bytes.byteOffset,
      this.bytes.byteOffset + this.bytes.byteLength,
    ) as ArrayBuffer;
  }
}

export interface IAssetRelay {
  readonly name: string;
  fetch(target: URL, signal?: AbortSignal): Promise<Result<RelayedAsset, AppError>>;
}
