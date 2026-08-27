import { ErrorCode } from "./ErrorCode";

export interface SerializedError {
  code: ErrorCode;
  message: string;
  retryable: boolean;
  details?: Readonly<Record<string, unknown>>;
}

export abstract class AppError extends Error {
  abstract readonly code: ErrorCode;

  abstract readonly httpStatus: number;

  abstract readonly retryable: boolean;

  protected constructor(
    message: string,
    readonly details: Readonly<Record<string, unknown>> = {},
    options?: { cause?: unknown },
  ) {
    super(message, options);
    this.name = new.target.name;
  }

  toJSON(): SerializedError {
    return {
      code: this.code,
      message: this.message,
      retryable: this.retryable,
      ...(Object.keys(this.details).length > 0 ? { details: this.details } : {}),
    };
  }

  static wrap(cause: unknown): AppError {
    if (cause instanceof AppError) {
      return cause;
    }
    if (cause instanceof DOMException && cause.name === "AbortError") {
      return new CancelledError();
    }
    if (cause instanceof DOMException && cause.name === "TimeoutError") {
      return new ProviderTimeoutError("Сервер слишком долго не отвечает. Попробуйте ещё раз.");
    }
    if (cause instanceof Error) {
      return new UnexpectedError(cause.message, {}, { cause });
    }
    return new UnexpectedError("Неизвестная ошибка", { raw: String(cause) });
  }
}

export class ConfigurationError extends AppError {
  readonly code = ErrorCode.Configuration;
  readonly httpStatus = 500;
  readonly retryable = false;

  constructor(message: string, details?: Readonly<Record<string, unknown>>) {
    super(message, details);
  }
}

export class ValidationError extends AppError {
  readonly code = ErrorCode.Validation;
  readonly httpStatus = 400;
  readonly retryable = false;

  constructor(message: string, details?: Readonly<Record<string, unknown>>) {
    super(message, details);
  }
}

export class UnsupportedFormatError extends AppError {
  readonly code = ErrorCode.UnsupportedFormat;
  readonly httpStatus = 415;
  readonly retryable = false;

  constructor(message: string, details?: Readonly<Record<string, unknown>>) {
    super(message, details);
  }
}

export class PayloadTooLargeError extends AppError {
  readonly code = ErrorCode.PayloadTooLarge;
  readonly httpStatus = 413;
  readonly retryable = false;

  constructor(message: string, details?: Readonly<Record<string, unknown>>) {
    super(message, details);
  }
}

export class ImageDecodeError extends AppError {
  readonly code = ErrorCode.ImageDecode;
  readonly httpStatus = 422;
  readonly retryable = false;

  constructor(message: string, details?: Readonly<Record<string, unknown>>, options?: { cause?: unknown }) {
    super(message, details, options);
  }
}

export class UploadError extends AppError {
  readonly code = ErrorCode.Upload;
  readonly httpStatus = 502;
  readonly retryable = true;

  constructor(message: string, details?: Readonly<Record<string, unknown>>, options?: { cause?: unknown }) {
    super(message, details, options);
  }
}

export class ProviderUnavailableError extends AppError {
  readonly code = ErrorCode.ProviderUnavailable;
  readonly httpStatus = 503;
  readonly retryable = true;

  constructor(message: string, details?: Readonly<Record<string, unknown>>, options?: { cause?: unknown }) {
    super(message, details, options);
  }
}

export class ProviderRejectedError extends AppError {
  readonly code = ErrorCode.ProviderRejected;
  readonly httpStatus = 422;
  readonly retryable = false;

  constructor(message: string, details?: Readonly<Record<string, unknown>>) {
    super(message, details);
  }
}

export class ProviderTimeoutError extends AppError {
  readonly code = ErrorCode.ProviderTimeout;
  readonly httpStatus = 504;
  readonly retryable = true;

  constructor(message: string, details?: Readonly<Record<string, unknown>>) {
    super(message, details);
  }
}

export class RateLimitedError extends AppError {
  readonly code = ErrorCode.RateLimited;
  readonly httpStatus = 429;
  readonly retryable = true;

  constructor(
    message: string,
    readonly retryAfterMs: number,
    details?: Readonly<Record<string, unknown>>,
  ) {
    super(message, { ...details, retryAfterMs });
  }
}

export class UnauthorizedError extends AppError {
  readonly code = ErrorCode.Unauthorized;
  readonly httpStatus = 502;
  readonly retryable = false;

  constructor(message: string, details?: Readonly<Record<string, unknown>>) {
    super(message, details);
  }
}

export class NotFoundError extends AppError {
  readonly code = ErrorCode.NotFound;
  readonly httpStatus = 404;
  readonly retryable = false;

  constructor(message: string, details?: Readonly<Record<string, unknown>>) {
    super(message, details);
  }
}

export class NetworkError extends AppError {
  readonly code = ErrorCode.Network;
  readonly httpStatus = 503;
  readonly retryable = true;

  constructor(message: string, details?: Readonly<Record<string, unknown>>, options?: { cause?: unknown }) {
    super(message, details, options);
  }
}

export class CancelledError extends AppError {
  readonly code = ErrorCode.Cancelled;
  readonly httpStatus = 499;
  readonly retryable = false;

  constructor(message = "Операция отменена") {
    super(message);
  }
}

export class UnexpectedError extends AppError {
  readonly code = ErrorCode.Unexpected;
  readonly httpStatus = 500;
  readonly retryable = true;

  constructor(message: string, details?: Readonly<Record<string, unknown>>, options?: { cause?: unknown }) {
    super(message, details, options);
  }
}
