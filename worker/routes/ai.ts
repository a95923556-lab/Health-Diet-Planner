import type { Env } from '../index';

export async function handleAiRoute(_request: Request, env: Env, pathname: string): Promise<Response> {
  if (!env.AI) {
    return Response.json(
      { error: 'Cloudflare Workers AI binding is not configured.', route: pathname },
      { status: 501 }
    );
  }
  return Response.json(
    {
      status: 'worker_route_ready',
      route: pathname,
      note: 'Connect Workers AI / AI Gateway model call with schema validation.',
    },
    { status: 501 }
  );
}
