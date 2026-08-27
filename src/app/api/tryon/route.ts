import { FormFields } from "@/application/dto/contract";
import { MultipartRequestParser } from "@/infrastructure/http/MultipartRequestParser";
import { ServiceContainer } from "@/infrastructure/container/ServiceContainer";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function POST(request: Request): Promise<Response> {
  const container = ServiceContainer.current();
  const responder = container.responder;

  try {
    const parser = new MultipartRequestParser(container.config.uploads.maxRequestSize);
    const parsed = await parser.parse(request, [FormFields.person, FormFields.product]);
    if (parsed.isErr()) {
      return responder.failure(parsed.unwrapErr());
    }

    const assets = parsed.unwrap();
    const outcome = await container.submitTryOn.execute({
      person: assets.require(FormFields.person),
      product: assets.require(FormFields.product),
      signal: request.signal,
    });

    return outcome.match({
      ok: (job) => responder.ok(container.presenter.present(job)),
      err: (error) => responder.failure(error),
    });
  } catch (cause) {
    return responder.fromUnknown(cause);
  }
}
