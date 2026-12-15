import { createClient, type SupabaseClient } from 'npm:@supabase/supabase-js@2';

export const VALID_INVESTMENT_CATEGORIES = new Set([
  'Tier 1 (₹7,35,70,000 Components / ₹7.5 Crore Document Stated)',
  'Tier 2 (To be confirmed)',
  'Tier 3 (To be confirmed)',
  'Tier 1',
  'Tier 2',
  'Tier 3',
  'Tier 1 (Approx. ₹7.5 Crore)',
  'Tier 2 (Approx. ₹2.5 Crore)',
  'Tier 3 (NA — Awaiting Confirmation)',
]);

export const ALLOWED_DOCUMENT_MIME_TYPES = new Set([
  'application/pdf',
  'image/jpeg',
  'image/png',
  'video/mp4',
]);

export const MAX_DOCUMENT_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

const PRODUCTION_ALLOWED_ORIGINS = new Set([
  'https://www.jewelleryfranchiseindia.com',
  'https://jewelleryfranchiseindia.com',
]);

export function isOriginAllowed(origin: string | null): boolean {
  if (!origin) return true; // Same-origin / server-to-server without Origin header
  try {
    const parsed = new URL(origin);
    const parsedOrigin = parsed.origin.toLowerCase();
    const host = parsed.hostname.toLowerCase();
    if (PRODUCTION_ALLOWED_ORIGINS.has(parsedOrigin)) {
      return true;
    }
    const configuredAppUrl = Deno.env.get('APP_URL');
    if (
      configuredAppUrl &&
      /^https?:\/\//i.test(configuredAppUrl) &&
      !configuredAppUrl.includes('MY_APP_URL')
    ) {
      const allowedUrl = new URL(configuredAppUrl);
      if (parsedOrigin === allowedUrl.origin.toLowerCase()) {
        return true;
      }
    }
    const extraOrigins = (Deno.env.get('ALLOWED_ORIGINS') || '')
      .split(',')
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);
    if (extraOrigins.includes(parsed.origin.toLowerCase())) {
      return true;
    }
    if (host === 'localhost' || host === '127.0.0.1') {
      return true;
    }
    if (
      host === 'franchise-portal-copy.vercel.app' ||
      (host.startsWith('franchise-portal-copy-') && host.endsWith('.vercel.app')) ||
      host.endsWith('.run.app') ||
      host.endsWith('.web.app') ||
      host.endsWith('.aistudio.google.com')
    ) {
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

export function buildCorsHeaders(req: Request): Record<string, string> {
  const origin = req.headers.get('origin');
  const headers: Record<string, string> = {
    'Access-Control-Allow-Headers':
      'authorization, x-client-info, apikey, content-type, x-supabase-api-version',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  };
  if (origin && isOriginAllowed(origin)) {
    headers['Access-Control-Allow-Origin'] = origin;
  }
  return headers;
}

export function jsonResponse(
  req: Request,
  body: unknown,
  status = 200,
  extraHeaders: Record<string, string> = {}
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...buildCorsHeaders(req),
      ...extraHeaders,
    },
  });
}

export function handlePreflight(req: Request): Response | null {
  const origin = req.headers.get('origin');
  if (!isOriginAllowed(origin)) {
    return new Response(JSON.stringify({ error: 'Cross-origin request rejected.' }), {
      status: 403,
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
    });
  }
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: buildCorsHeaders(req) });
  }
  return null;
}

export function getSupabaseAdminClient(): SupabaseClient {
  const url = Deno.env.get('SUPABASE_URL');
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!url || !serviceKey) {
    throw new Error('Supabase server environment secrets are not configured.');
  }
  return createClient(url, serviceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

export async function sha256Hex(input: string): Promise<string> {
  const bytes = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function getClientIp(req: Request): string {
  const xff = req.headers.get('x-forwarded-for');
  if (xff && xff.trim()) {
    return xff.split(',')[0].trim();
  }
  const cfIp = req.headers.get('cf-connecting-ip');
  if (cfIp && cfIp.trim()) {
    return cfIp.trim();
  }
  return 'unknown';
}

export async function checkDbRateLimit(
  adminClient: SupabaseClient,
  req: Request,
  bucket: string,
  maxRequests: number,
  windowMs: number
): Promise<{ allowed: boolean; retryAfterSec: number }> {
  const salt = Deno.env.get('RATE_LIMIT_SALT') || Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || 'portal-salt';
  const ipHash = (await sha256Hex(`${salt}:${getClientIp(req)}`)).slice(0, 32);
  const windowStartIso = new Date(Date.now() - windowMs).toISOString();

  const { data: recentEvents, error: selectErr } = await adminClient
    .from('rate_limit_events')
    .select('created_at')
    .eq('bucket', bucket)
    .eq('ip_hash', ipHash)
    .gte('created_at', windowStartIso)
    .order('created_at', { ascending: true })
    .limit(maxRequests + 1);

  if (selectErr) {
    console.error('Rate limit check error:', selectErr.message);
    return { allowed: true, retryAfterSec: 0 };
  }

  if (recentEvents && recentEvents.length >= maxRequests) {
    const oldestTime = new Date(recentEvents[0].created_at).getTime();
    const retryAfterSec = Math.max(1, Math.ceil((oldestTime + windowMs - Date.now()) / 1000));
    return { allowed: false, retryAfterSec };
  }

  await adminClient.from('rate_limit_events').insert({ bucket, ip_hash: ipHash });

  // Probabilistic cleanup of stale rate-limit events (> 1 hour old)
  if (Math.random() < 0.05) {
    const pruneCutoff = new Date(Date.now() - 60 * 60_000).toISOString();
    await adminClient.from('rate_limit_events').delete().lt('created_at', pruneCutoff);
  }

  return { allowed: true, retryAfterSec: 0 };
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (const b of bytes) {
    binary += String.fromCharCode(b);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(str: string): Uint8Array {
  const padded = str.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((str.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function getHmacKey(): Promise<CryptoKey> {
  const secret = Deno.env.get('UPLOAD_TOKEN_SECRET') || Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!secret) {
    throw new Error('Upload signing secret is not configured.');
  }
  return crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify']
  );
}

export interface UploadTokenPayload {
  enquiryId: string;
  referenceId: string;
  exp: number;
}

export async function signUploadToken(payload: UploadTokenPayload): Promise<string> {
  const key = await getHmacKey();
  const payloadB64 = toBase64Url(new TextEncoder().encode(JSON.stringify(payload)));
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(payloadB64));
  return `${payloadB64}.${toBase64Url(new Uint8Array(sig))}`;
}

export async function verifyUploadToken(token: string): Promise<UploadTokenPayload | null> {
  try {
    const parts = token.split('.');
    if (parts.length !== 2) return null;
    const [payloadB64, sigB64] = parts;
    const key = await getHmacKey();
    const valid = await crypto.subtle.verify(
      'HMAC',
      key,
      fromBase64Url(sigB64),
      new TextEncoder().encode(payloadB64)
    );
    if (!valid) return null;
    const parsed = JSON.parse(new TextDecoder().decode(fromBase64Url(payloadB64))) as UploadTokenPayload;
    if (
      !parsed ||
      typeof parsed.enquiryId !== 'string' ||
      typeof parsed.referenceId !== 'string' ||
      typeof parsed.exp !== 'number' ||
      Date.now() > parsed.exp
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function normalizeText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(/\s+/g, ' ').trim().slice(0, maxLen);
}

export function normalizeMobile(value: unknown): string {
  if (typeof value !== 'string') return '';
  const digits = value.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    return digits.slice(2);
  }
  if (digits.length === 11 && digits.startsWith('0')) {
    return digits.slice(1);
  }
  return digits;
}

export function isValidIndianMobile(digits: string): boolean {
  return /^[6-9]\d{9}$/.test(digits);
}

export function isValidEmail(email: string): boolean {
  if (email.length > 254) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}
