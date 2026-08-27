import { AppError, CancelledError } from "@/core/errors/AppError";
import { IClock, SystemClock } from "@/core/ports/IClock";
import { ILogger } from "@/core/ports/ILogger";
import { SilentLogger } from "@/infrastructure/logging/ConsoleLogger";
import { HttpErrorMapper } from "./HttpErrorMapper";
import { RetryPolicy } from "./RetryPolicy";

export interface HttpRequest {
  readonly method: "GET" | "POST" | "PUT" | "DELETE";
  readonly url: string;
  readonly headers?: Readonly<Record<string, string>>;
  readonly body?: BodyInit;
  readonly timeoutMs?: number;
  readonly signal?: AbortSignal;
  readonly retryPolicy?: RetryPolicy;
}

export class HttpResponseEnvelope {
  constructor(
    readonly status: number,
    readonly headers: Headers,
    readonly rawBody: string,
  ) {}

  json<T>(): T {
    return JSON.parse(this.rawBody) as T;
  }
}

export class HttpClient {
  constructor(
    private readonly defaultTimeoutMs = 20000,
    private readonly clock: IClock = new SystemClock(),
    private readonly mapper: HttpErrorMapper = new HttpErrorMapper(),
    private readonly logger: ILogger = new SilentLogger(),
  ) {}

  async send(request: HttpRequest): Promise<HttpResponseEnvelope> {
    const policy = request.retryPolicy ?? RetryPolicy.standard();
    let attempt = 0;

    for (;;) {
      attempt += 1;
      try {
        return await this.attempt(request);
      } catch (cause) {
        const error = AppError.wrap(cause);
        if (error instanceof CancelledError || !policy.shouldRetry(error, attempt)) {
          throw error;
        }
        const delay = policy.delayFor(error, attempt);
        this.logger.warn("Повтор запроса", { url: request.url, attempt, delay, code: error.code });
        await this.clock.sleep(delay, request.signal);
      }
    }
  }

  private async attempt(request: HttpRequest): Promise<HttpResponseEnvelope> {
    const timeout = AbortSignal.timeout(request.timeoutMs ?? this.defaultTimeoutMs);
    const signal = request.signal ? AbortSignal.any([timeout, request.signal]) : timeout;

    let response: Response;
    try {
      response = await fetch(request.url, {
        method: request.method,
        headers: request.headers,
        body: request.body,
        signal,
        cache: "no-store",
      });
    } catch (cause) {
      if (request.signal?.aborted) {
        throw new CancelledError();
      }
      throw this.mapper.fromTransport(cause, request.url);
    }

    const rawBody = await response.text();
    if (!response.ok) {
      throw this.mapper.fromStatus(response.status, rawBody, request.url);
    }
    return new HttpResponseEnvelope(response.status, response.headers, rawBody);
  }
}
