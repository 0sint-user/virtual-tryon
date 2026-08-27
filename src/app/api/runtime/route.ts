import { RuntimeInfoDto } from "@/application/dto/contract";
import { ServiceContainer } from "@/infrastructure/container/ServiceContainer";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(): Promise<Response> {
  const container = ServiceContainer.current();
  const config = container.config;

  const payload: RuntimeInfoDto = {
    provider: container.provider.name,
    mocked: config.isMocked,
    maxFileSizeBytes: config.uploads.maxFileSize.bytes,
    targetFileSizeBytes: config.uploads.clientTargetSize.bytes,
    maxEdgePx: config.uploads.clientMaxEdge,
    expectedDurationMs: config.job.expectedDurationMs,
    submitTimeoutMs: config.job.submitTimeoutMs,
  };

  return container.responder.ok(payload);
}
