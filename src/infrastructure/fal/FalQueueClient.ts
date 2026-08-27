import { ILogger } from "@/core/ports/ILogger";
import { FalConfig } from "@/infrastructure/config/AppConfig";
import { HttpClient } from "@/infrastructure/http/HttpClient";
import { RetryPolicy } from "@/infrastructure/http/RetryPolicy";
import { SilentLogger } from "@/infrastructure/logging/ConsoleLogger";

export interface FalQueueAcknowledgement {
  request_id: string;
  status?: string;
  queue_position?: number;
}

export interface FalQueueStatus {
  status: "IN_QUEUE" | "IN_PROGRESS" | "COMPLETED";
  request_id: string;
  queue_position?: number;
  logs?: unknown;
}

export interface FalImageFile {
  url: string;
  content_type?: string | null;
  file_name?: string | null;
  file_size?: number | null;
  width?: number | null;
  height?: number | null;
}

export interface FalTryOnResult {
  images: FalImageFile[];
}

export class FalQueueClient {
  constructor(
    private readonly config: FalConfig,
    private readonly http: HttpClient,
    private readonly logger: ILogger = new SilentLogger(),
  ) {}

  private authHeaders(): Record<string, string> {
    return { Authorization: `Key ${this.config.requireApiKey()}`, "Content-Type": "application/json" };
  }

  async submit(payload: Readonly<Record<string, unknown>>, signal?: AbortSignal): Promise<FalQueueAcknowledgement> {
    const response = await this.http.send({
      method: "POST",
      url: this.config.submitUrl(),
      headers: this.authHeaders(),
      body: JSON.stringify(payload),
      timeoutMs: 25000,
      signal,
      retryPolicy: RetryPolicy.of(2, 500, 2500),
    });
    const acknowledgement = response.json<FalQueueAcknowledgement>();
    this.logger.info("Задача поставлена в очередь", { requestId: acknowledgement.request_id });
    return acknowledgement;
  }

  async status(requestId: string, signal?: AbortSignal): Promise<FalQueueStatus> {
    const response = await this.http.send({
      method: "GET",
      url: this.config.statusUrl(requestId),
      headers: this.authHeaders(),
      timeoutMs: 15000,
      signal,
      retryPolicy: RetryPolicy.of(2, 400, 2000),
    });
    return response.json<FalQueueStatus>();
  }

  async result(requestId: string, signal?: AbortSignal): Promise<FalTryOnResult> {
    const response = await this.http.send({
      method: "GET",
      url: this.config.resultUrl(requestId),
      headers: this.authHeaders(),
      timeoutMs: 25000,
      signal,
      retryPolicy: RetryPolicy.of(2, 400, 2000),
    });
    return response.json<FalTryOnResult>();
  }

  async cancel(requestId: string, signal?: AbortSignal): Promise<void> {
    await this.http.send({
      method: "PUT",
      url: this.config.cancelUrl(requestId),
      headers: this.authHeaders(),
      timeoutMs: 10000,
      signal,
      retryPolicy: RetryPolicy.none(),
    });
  }
}
