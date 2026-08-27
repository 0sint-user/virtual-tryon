import { NextResponse } from "next/server";
import { AppError, CancelledError } from "@/core/errors/AppError";
import { ILogger } from "@/core/ports/ILogger";
import { ErrorDto } from "@/application/dto/contract";

export class ApiResponder {
  constructor(private readonly logger: ILogger) {}

  ok<T extends object>(payload: T, headers?: Record<string, string>): NextResponse {
    return NextResponse.json(payload, {
      status: 200,
      headers: { "Cache-Control": "no-store", ...headers },
    });
  }

  failure(error: AppError): NextResponse {
    const body: ErrorDto = { error: error.toJSON() };
    const status = error instanceof CancelledError ? 499 : error.httpStatus;
    this.logger.warn("Ответ с ошибкой", { code: error.code, status, message: error.message });
    return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
  }

  fromUnknown(cause: unknown): NextResponse {
    return this.failure(AppError.wrap(cause));
  }
}
