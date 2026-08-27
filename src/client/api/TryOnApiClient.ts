import { ApiRoutes, ErrorDto, FormFields, JobDto, RuntimeInfoDto } from "@/application/dto/contract";
import { AppError, NetworkError, UnexpectedError } from "@/core/errors/AppError";
import { ErrorCode } from "@/core/errors/ErrorCode";

class RemoteError extends AppError {
  readonly code: ErrorCode;
  readonly httpStatus: number;
  readonly retryable: boolean;

  constructor(payload: ErrorDto["error"], status: number) {
    super(payload.message, payload.details ?? {});
    this.code = payload.code;
    this.httpStatus = status;
    this.retryable = payload.retryable;
  }
}

export class TryOnApiClient {
  constructor(private readonly baseUrl = "") {}

  async runtimeInfo(signal?: AbortSignal): Promise<RuntimeInfoDto> {
    return this.request<RuntimeInfoDto>(ApiRoutes.runtime, { method: "GET", signal });
  }

  async submit(input: { person: File; product: File; signal?: AbortSignal }): Promise<JobDto> {
    const form = new FormData();
    form.append(FormFields.person, input.person);
    form.append(FormFields.product, input.product);
    return this.request<JobDto>(ApiRoutes.submit, { method: "POST", body: form, signal: input.signal });
  }

  async job(jobId: string, signal?: AbortSignal): Promise<JobDto> {
    return this.request<JobDto>(ApiRoutes.job(jobId), { method: "GET", signal });
  }

  async cancel(jobId: string): Promise<void> {
    await this.request<{ cancelled: boolean }>(ApiRoutes.job(jobId), { method: "DELETE" });
  }

  private async request<T>(path: string, init: RequestInit): Promise<T> {
    let response: Response;
    try {
      response = await fetch(`${this.baseUrl}${path}`, { ...init, cache: "no-store" });
    } catch (cause) {
      if (init.signal?.aborted) {
        throw AppError.wrap(cause);
      }
      throw new NetworkError("Нет связи с сервером. Проверьте интернет.", { path }, { cause });
    }

    const raw = await response.text();
    if (!response.ok) {
      throw this.toError(raw, response.status);
    }
    try {
      return JSON.parse(raw) as T;
    } catch (cause) {
      throw new UnexpectedError("Сервер вернул неожиданный ответ.", { path }, { cause });
    }
  }

  private toError(raw: string, status: number): AppError {
    try {
      const parsed = JSON.parse(raw) as ErrorDto;
      if (parsed?.error?.message) {
        return new RemoteError(parsed.error, status);
      }
    } catch {
      return new UnexpectedError(`Сервер ответил ошибкой ${status}.`, { status });
    }
    return new UnexpectedError(`Сервер ответил ошибкой ${status}.`, { status });
  }
}
