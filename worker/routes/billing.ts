import type { Env } from '../index';

export async function handleBillingRoute(_request: Request, env: Env, pathname: string): Promise<Response> {
  if (!env.STRIPE_SECRET_KEY) {
    return Response.json(
      { error: 'Billing webhook/checkout secret not configured.', route: pathname },
      { status: 501 }
    );
  }
  return Response.json({ status: 'billing_route_ready', route: pathname }, { status: 501 });
}
