import { request as httpsRequest, type RequestOptions } from "node:https";
import { CancelledError, NetworkError, ProviderTimeoutError } from "@/core/errors/AppError";
import { IHttpRangeTransport, TransportProbe, TransportResponse } from "@/core/ports/IHttpRangeTransport";
import { ByteRange } from "@/core/values/ByteRange";

export class IsolatedSocketTransport implements IHttpRangeTransport {
  readonly name = "isolated-socket";

  async probe(target: URL, timeoutMs: number, signal?: AbortSignal): Promise<TransportProbe | null> {
    try {
      const response = await this.send(target, { method: "HEAD" }, timeoutMs, signal);
      if (response.status < 200 || response.status >= 300) {
        return null;
      }
      const size = Number.parseInt(response.headers["content-length"] ?? "", 10);
      const acceptRanges = (response.headers["accept-ranges"] ?? "").toLowerCase();
      return {
        size: Number.isFinite(size) ? size : 0,
        contentType: response.headers["content-type"] ?? "image/png",
        supportsRanges: acceptRanges.includes("bytes"),
      };
    } catch {
      return null;
    }
  }

  async fetchRange(
    target: URL,
    range: ByteRange,
    timeoutMs: number,
    signal?: AbortSignal,
  ): Promise<TransportResponse> {
    const response = await this.send(target, { method: "GET", headers: { Range: range.header } }, timeoutMs, signal);
    return { status: response.status, bytes: response.bytes };
  }

  private send(
    target: URL,
    options: { method: string; headers?: Record<string, string> },
    timeoutMs: number,
    signal?: AbortSignal,
  ): Promise<{ status: number; headers: Record<string, string>; bytes: Uint8Array }> {
    return new Promise((resolve, reject) => {
      if (signal?.aborted) {
        reject(new CancelledError());
        return;
      }

      const requestOptions: RequestOptions = {
        protocol: target.protocol,
        hostname: target.hostname,
        port: target.port || 443,
        path: `${target.pathname}${target.search}`,
        method: options.method,
        headers: { ...options.headers, "Accept-Encoding": "identity" },
        agent: false,
      };

      const clientRequest = httpsRequest(requestOptions, (response) => {
        const chunks: Buffer[] = [];
        response.on("data", (chunk: Buffer) => chunks.push(chunk));
        response.on("end", () => {
          cleanup();
          const headers: Record<string, string> = {};
          for (const [key, value] of Object.entries(response.headers)) {
            headers[key] = Array.isArray(value) ? value.join(", ") : (value ?? "");
          }
          resolve({ status: response.statusCode ?? 0, headers, bytes: new Uint8Array(Buffer.concat(chunks)) });
        });
        response.on("error", (cause) => {
          cleanup();
          reject(new NetworkError("Обрыв при чтении ответа хранилища.", { host: target.hostname }, { cause }));
        });
      });

      const onAbort = () => {
        clientRequest.destroy();
        reject(new CancelledError());
      };

      const cleanup = () => {
        signal?.removeEventListener("abort", onAbort);
      };

      clientRequest.setTimeout(timeoutMs, () => {
        clientRequest.destroy();
        cleanup();
        reject(new ProviderTimeoutError("Хранилище не ответило вовремя.", { host: target.hostname }));
      });

      clientRequest.on("error", (cause) => {
        cleanup();
        reject(new NetworkError("Не удалось соединиться с хранилищем.", { host: target.hostname }, { cause }));
      });

      signal?.addEventListener("abort", onAbort, { once: true });
      clientRequest.end();
    });
  }
}
