import { ByteRange } from "../values/ByteRange";

export interface TransportResponse {
  readonly status: number;
  readonly bytes: Uint8Array;
}

export interface TransportProbe {
  readonly size: number;
  readonly contentType: string;
  readonly supportsRanges: boolean;
}

export interface IHttpRangeTransport {
  readonly name: string;
  probe(target: URL, timeoutMs: number, signal?: AbortSignal): Promise<TransportProbe | null>;
  fetchRange(target: URL, range: ByteRange, timeoutMs: number, signal?: AbortSignal): Promise<TransportResponse>;
}
