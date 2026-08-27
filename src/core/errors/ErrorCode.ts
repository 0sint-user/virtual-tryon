export const ErrorCode = {
  Configuration: "CONFIGURATION",
  Validation: "VALIDATION",
  UnsupportedFormat: "UNSUPPORTED_FORMAT",
  PayloadTooLarge: "PAYLOAD_TOO_LARGE",
  ImageDecode: "IMAGE_DECODE",
  Upload: "UPLOAD",
  ProviderUnavailable: "PROVIDER_UNAVAILABLE",
  ProviderRejected: "PROVIDER_REJECTED",
  ProviderTimeout: "PROVIDER_TIMEOUT",
  RateLimited: "RATE_LIMITED",
  Unauthorized: "UNAUTHORIZED",
  NotFound: "NOT_FOUND",
  Network: "NETWORK",
  Cancelled: "CANCELLED",
  Unexpected: "UNEXPECTED",
} as const;

export type ErrorCode = (typeof ErrorCode)[keyof typeof ErrorCode];
