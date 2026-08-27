import {
  AppError,
  NetworkError,
  NotFoundError,
  ProviderRejectedError,
  ProviderTimeoutError,
  ProviderUnavailableError,
  RateLimitedError,
  UnauthorizedError,
  UnexpectedError,
} from "@/core/errors/AppError";

export class HttpErrorMapper {
  fromStatus(status: number, body: string, url: string): AppError {
    const message = this.extractMessage(body);
    const context = { status, url, body: body.slice(0, 400) };

    if (status === 401 || status === 403) {
      return new UnauthorizedError("Сервис генерации отклонил ключ доступа.", context);
    }
    if (status === 404) {
      return new NotFoundError("Задача не найдена или уже удалена.", context);
    }
    if (status === 408 || status === 504) {
      return new ProviderTimeoutError("Сервис генерации не ответил вовремя.", context);
    }
    if (status === 429) {
      return new RateLimitedError("Слишком много запросов. Попробуйте через минуту.", 5000, context);
    }
    if (status === 422 || status === 400) {
      return new ProviderRejectedError(message ?? "Сервис не принял изображения.", context);
    }
    if (status >= 500) {
      return new ProviderUnavailableError("Сервис генерации временно недоступен.", context);
    }
    return new UnexpectedError(message ?? `Неожиданный ответ сервиса (${status}).`, context);
  }

  fromTransport(cause: unknown, url: string): AppError {
    if (cause instanceof AppError) {
      return cause;
    }
    if (cause instanceof DOMException && cause.name === "TimeoutError") {
      return new ProviderTimeoutError("Превышено время ожидания ответа.", { url });
    }
    if (cause instanceof DOMException && cause.name === "AbortError") {
      return AppError.wrap(cause);
    }
    return new NetworkError("Не удалось связаться с сервисом генерации.", { url }, { cause });
  }

  private extractMessage(body: string): string | null {
    try {
      const parsed = JSON.parse(body) as { detail?: unknown; message?: unknown; error?: unknown };
      const detail = parsed.detail ?? parsed.message ?? parsed.error;
      if (typeof detail === "string") {
        return detail;
      }
      if (Array.isArray(detail)) {
        const first = detail[0] as { msg?: unknown } | undefined;
        if (first && typeof first.msg === "string") {
          return first.msg;
        }
      }
      return null;
    } catch {
      return null;
    }
  }
}
