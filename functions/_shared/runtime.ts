export interface AiBinding {
  run(model: string, input: Record<string, unknown>): Promise<unknown>;
}

export interface R2TempBucket {
  put(key: string, value: ArrayBuffer | ArrayBufferView | string, options?: Record<string, unknown>): Promise<unknown>;
  delete(key: string): Promise<unknown>;
}

export interface PagesEnv {
  AI?: AiBinding;
  R2_AI_TEMP?: R2TempBucket;
  SUPABASE_URL?: string;
  SUPABASE_ANON_KEY?: string;
  AI_MODEL_CHAT?: string;
  AI_MODEL_RECIPE?: string;
  AI_MODEL_VISION?: string;
}

export interface AuthenticatedUser {
  id: string;
  email?: string;
  email_confirmed_at?: string | null;
  user_metadata?: Record<string, unknown>;
}

export function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store, private',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'no-referrer',
    },
  });
}

export async function authenticate(request: Request, env: PagesEnv): Promise<AuthenticatedUser | Response> {
  const authorization = request.headers.get('Authorization');
  if (!authorization?.startsWith('Bearer ')) return json({ error: 'Sign in is required.' }, 401);
  if (!env.SUPABASE_URL || !env.SUPABASE_ANON_KEY) return json({ error: 'Authentication service is not configured.' }, 503);

  try {
    const response = await fetch(new URL('/auth/v1/user', env.SUPABASE_URL), {
      headers: {
        apikey: env.SUPABASE_ANON_KEY,
        Authorization: authorization,
      },
    });
    if (!response.ok) return json({ error: 'Your session is invalid or expired. Please sign in again.' }, 401);
    const user = await response.json() as AuthenticatedUser;
    if (!user.id || !user.email_confirmed_at) return json({ error: 'Please verify your email before using this feature.' }, 403);
    return user;
  } catch {
    return json({ error: 'Could not verify your session.' }, 503);
  }
}

export async function readJson(request: Request, maxBytes = 32_000): Promise<Record<string, unknown> | Response> {
  const length = Number(request.headers.get('Content-Length') || 0);
  if (length > maxBytes) return json({ error: 'Request is too large.' }, 413);
  if (!request.headers.get('Content-Type')?.toLowerCase().includes('application/json')) {
    return json({ error: 'Content-Type must be application/json.' }, 415);
  }
  try {
    const body = await request.json();
    if (!body || typeof body !== 'object' || Array.isArray(body)) return json({ error: 'Invalid request body.' }, 400);
    return body as Record<string, unknown>;
  } catch {
    return json({ error: 'Invalid JSON request body.' }, 400);
  }
}

export async function loadUserAllergens(user: AuthenticatedUser, request: Request, env: PagesEnv): Promise<string[] | Response> {
  if (!env.SUPABASE_URL || !env.SUPABASE_ANON_KEY) return json({ error: 'Profile service is not configured.' }, 503);
  const authorization = request.headers.get('Authorization')!;
  const url = new URL('/rest/v1/user_allergens', env.SUPABASE_URL);
  url.searchParams.set('select', 'custom_label,allergens(code,label_en)');
  url.searchParams.set('user_id', `eq.${user.id}`);
  try {
    const response = await fetch(url, {
      headers: { apikey: env.SUPABASE_ANON_KEY, Authorization: authorization },
    });
    if (!response.ok) return json({ error: 'Could not load your saved allergen profile.' }, 503);
    const rows = await response.json() as Array<{ custom_label?: string | null; allergens?: { code?: string; label_en?: string } | Array<{ code?: string; label_en?: string }> | null }>;
    return rows.flatMap((row) => {
      const related = Array.isArray(row.allergens) ? row.allergens[0] : row.allergens;
      return [related?.code, related?.label_en, row.custom_label].filter((value): value is string => Boolean(value));
    });
  } catch {
    return json({ error: 'Could not load your saved allergen profile.' }, 503);
  }
}

export function isResponse(value: unknown): value is Response {
  return value instanceof Response;
}

export function aiText(result: unknown): string {
  if (typeof result === 'string') return result;
  if (result && typeof result === 'object' && 'response' in result && typeof (result as { response?: unknown }).response === 'string') {
    return (result as { response: string }).response;
  }
  return '';
}

export function containsAllergen(value: string, allergens: string[]): boolean {
  const normalized = value.toLowerCase();
  return allergens.some((allergen) => allergen.trim().length > 1 && normalized.includes(allergen.toLowerCase()));
}

export function mergeAllergens(saved: string[], supplied: unknown): string[] {
  const clientValues = Array.isArray(supplied)
    ? supplied.filter((value): value is string => typeof value === 'string').map((value) => value.trim()).filter(Boolean).slice(0, 30)
    : [];
  return [...new Set([...saved, ...clientValues])];
}

export async function consumeAiQuota(
  request: Request,
  env: PagesEnv,
  endpoint: string,
  model: string,
): Promise<Response | null> {
  if (!env.SUPABASE_URL || !env.SUPABASE_ANON_KEY) return json({ error: 'AI quota service is not configured.' }, 503);
  const authorization = request.headers.get('Authorization');
  if (!authorization) return json({ error: 'Sign in is required.' }, 401);
  try {
    const response = await fetch(new URL('/rest/v1/rpc/consume_ai_quota', env.SUPABASE_URL), {
      method: 'POST',
      headers: {
        apikey: env.SUPABASE_ANON_KEY,
        Authorization: authorization,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ p_endpoint: endpoint, p_model: model }),
    });
    if (!response.ok) return json({ error: 'Could not verify your AI usage allowance.' }, 503);
    const allowed = await response.json();
    if (allowed !== true) return json({ error: 'Your daily AI request limit has been reached. Try again tomorrow or check your plan.' }, 429);
    return null;
  } catch {
    return json({ error: 'Could not verify your AI usage allowance.' }, 503);
  }
}
