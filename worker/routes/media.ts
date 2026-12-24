import type { Env } from '../index';

export async function handleMediaRoute(_request: Request, env: Env, pathname: string): Promise<Response> {
  if (!env.R2_PRIVATE || !env.R2_PUBLIC) {
    return Response.json(
      { error: 'Cloudflare R2 buckets are not configured.', route: pathname },
      { status: 501 }
    );
  }
  return Response.json(
    { status: 'r2_route_ready', route: pathname },
    { status: 501 }
  );
}
