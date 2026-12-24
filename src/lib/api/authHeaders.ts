import { getSupabaseClient } from '../supabase/client';

export async function getAuthenticatedHeaders(): Promise<Record<string, string>> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  const client = getSupabaseClient();
  if (!client) return headers;

  const { data } = await client.auth.getSession();
  if (data.session?.access_token) {
    headers.Authorization = `Bearer ${data.session.access_token}`;
  }
  return headers;
}
