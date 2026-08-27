import { NextResponse } from "next/server";
import { AssetProxyPolicy } from "@/infrastructure/http/AssetProxyPolicy";
import { AssetRelay } from "@/infrastructure/http/AssetRelay";
import { ServiceContainer } from "@/infrastructure/container/ServiceContainer";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

const policy = new AssetProxyPolicy();

const extensionByType: Readonly<Record<string, string>> = {
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/png": "png",
};

export async function GET(request: Request): Promise<Response> {
  const container = ServiceContainer.current();
  const params = new URL(request.url).searchParams;
  const resolved = policy.resolve(params.get("url"));

  if (resolved.isErr()) {
    return container.responder.failure(resolved.unwrapErr());
  }

  const relay = new AssetRelay(container.logger.child("asset-relay"));
  const relayed = await relay.fetch(resolved.unwrap(), request.signal);

  if (relayed.isErr()) {
    return container.responder.failure(relayed.unwrapErr());
  }

  const asset = relayed.unwrap();
  const asDownload = params.get("mode") === "download";
  const extension = extensionByType[asset.contentType] ?? "png";

  return new NextResponse(asset.bytes as unknown as BodyInit, {
    status: 200,
    headers: {
      "Content-Type": asset.contentType,
      "Content-Length": String(asset.bytes.byteLength),
      "Cache-Control": "private, max-age=600",
      ...(asDownload ? { "Content-Disposition": `attachment; filename="virtual-tryon.${extension}"` } : {}),
    },
  });
}
