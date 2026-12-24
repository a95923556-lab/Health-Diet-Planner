import { handleAiRoute } from './routes/ai';
import { handleBillingRoute } from './routes/billing';
import { handleMediaRoute } from './routes/media';

export interface Env {
  ASSETS: { fetch: (request: Request) => Promise<Response> };
  AI: unknown;
  R2_PUBLIC: unknown;
  R2_PRIVATE: unknown;
  R2_AI_TEMP: unknown;
  ENVIRONMENT: string;
  SUPABASE_URL?: string;
  SUPABASE_SERVICE_ROLE_KEY?: string;
  STRIPE_SECRET_KEY?: string;
  STRIPE_WEBHOOK_SECRET?: string;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === '/api/health') {
      return Response.json({
        status: 'ok',
        runtime: 'cloudflare-workers',
        environment: env.ENVIRONMENT ?? 'staging',
        ai_bound: Boolean(env.AI),
        r2_bound: Boolean(env.R2_PUBLIC && env.R2_PRIVATE && env.R2_AI_TEMP),
      });
    }
    if (url.pathname.startsWith('/api/ai/')) {
      return handleAiRoute(request, env, url.pathname);
    }
    if (url.pathname.startsWith('/api/upload') || url.pathname.startsWith('/api/private-media/')) {
      return handleMediaRoute(request, env, url.pathname);
    }
    if (url.pathname.startsWith('/api/billing/')) {
      return handleBillingRoute(request, env, url.pathname);
    }
    return env.ASSETS.fetch(request);
  },
};
