interface R2BucketBinding {
  get(key: string): Promise<unknown>;
}

interface PagesEnv {
  AI?: { run(model: string, input: Record<string, unknown>): Promise<unknown> };
  R2_PUBLIC?: R2BucketBinding;
  R2_PRIVATE?: R2BucketBinding;
  R2_AI_TEMP?: R2BucketBinding;
  ENVIRONMENT?: string;
}

interface PagesContext {
  env: PagesEnv;
}

export function onRequestGet({ env }: PagesContext): Response {
  const bindings = {
    ai: Boolean(env.AI),
    public: Boolean(env.R2_PUBLIC),
    private: Boolean(env.R2_PRIVATE),
    aiTemp: Boolean(env.R2_AI_TEMP),
  };

  return Response.json(
    {
      status: Object.values(bindings).every(Boolean) ? 'ok' : 'degraded',
      runtime: 'cloudflare-pages-functions',
      environment: env.ENVIRONMENT ?? 'production',
      r2: bindings,
    },
    {
      status: Object.values(bindings).every(Boolean) ? 200 : 503,
      headers: {
        'Cache-Control': 'no-store',
        'X-Content-Type-Options': 'nosniff',
      },
    },
  );
}
