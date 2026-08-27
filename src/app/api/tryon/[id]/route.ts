import { ServiceContainer } from "@/infrastructure/container/ServiceContainer";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(request: Request, context: RouteContext): Promise<Response> {
  const container = ServiceContainer.current();
  const responder = container.responder;

  try {
    const { id } = await context.params;
    const outcome = await container.getTryOnJob.execute(id, request.signal);
    return outcome.match({
      ok: (job) => responder.ok(container.presenter.present(job)),
      err: (error) => responder.failure(error),
    });
  } catch (cause) {
    return responder.fromUnknown(cause);
  }
}

export async function DELETE(request: Request, context: RouteContext): Promise<Response> {
  const container = ServiceContainer.current();
  const responder = container.responder;

  try {
    const { id } = await context.params;
    const outcome = await container.cancelTryOnJob.execute(id, request.signal);
    return outcome.match({
      ok: () => responder.ok({ cancelled: true }),
      err: (error) => responder.failure(error),
    });
  } catch (cause) {
    return responder.fromUnknown(cause);
  }
}
