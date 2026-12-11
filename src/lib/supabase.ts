import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const rawUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() || '';
const rawAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() || '';

export const isSupabaseConfigured = Boolean(
  rawUrl && rawAnonKey && /^https?:\/\//i.test(rawUrl)
);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(rawUrl, rawAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: false,
      },
    })
  : null;

export function getEdgeFunctionUrl(functionName: string): string {
  const base = rawUrl.replace(/\/+$/, '');
  return `${base}/functions/v1/${functionName}`;
}

export function getSupabaseAnonHeaders(): Record<string, string> {
  return {
    'Content-Type': 'application/json',
    apikey: rawAnonKey,
    Authorization: `Bearer ${rawAnonKey}`,
  };
}
