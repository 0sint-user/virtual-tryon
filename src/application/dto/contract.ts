import { JobStatus } from "@/core/entities/JobStatus";
import { SerializedError } from "@/core/errors/AppError";

export interface GeneratedImageDto {
  readonly url: string;
  readonly contentType: string;
  readonly width: number | null;
  readonly height: number | null;
  readonly fileSize: number | null;
}

export interface JobDto {
  readonly id: string;
  readonly status: JobStatus;
  readonly queuePosition: number | null;
  readonly images: readonly GeneratedImageDto[];
  readonly error: SerializedError | null;
  readonly pollAfterMs: number;
}

export interface ErrorDto {
  readonly error: SerializedError;
}

export interface RuntimeInfoDto {
  readonly provider: string;
  readonly mocked: boolean;
  readonly maxFileSizeBytes: number;
  readonly targetFileSizeBytes: number;
  readonly maxEdgePx: number;
  readonly expectedDurationMs: number;
  readonly submitTimeoutMs: number;
}

export const ApiRoutes = {
  submit: "/api/tryon",
  job: (id: string) => `/api/tryon/${encodeURIComponent(id)}`,
  runtime: "/api/runtime",
} as const;

export const FormFields = {
  person: "person",
  product: "product",
  variants: "variants",
} as const;
