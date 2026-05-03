/**
 * Shared Gemini client + cache + usage logger for MV edge functions.
 *
 * Why edge-side: we never want the Gemini API key in the mobile bundle.
 * The function uses the service role to read/write `mv_ai_cache` and
 * `mv_ai_usage`, while the client authenticates with its user JWT (RLS
 * enforced via auth.uid() in `mv_ai_usage`).
 */

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.0';

const MODEL = Deno.env.get('GEMINI_MODEL') ?? 'gemini-1.5-flash-latest';
const GEMINI_API_KEY = Deno.env.get('GEMINI_API_KEY') ?? '';
const SUPABASE_URL = Deno.env.get('SUPABASE_URL') ?? '';
const SERVICE_ROLE = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';

const RATE_LIMIT_PER_DAY = 100;

export const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

export function jsonResponse(data: unknown, init?: ResponseInit) {
  return new Response(JSON.stringify(data), {
    ...init,
    headers: {
      ...corsHeaders,
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
  });
}

const admin = SUPABASE_URL && SERVICE_ROLE
  ? createClient(SUPABASE_URL, SERVICE_ROLE, { auth: { persistSession: false } })
  : null;

export async function authedUserId(req: Request): Promise<string | null> {
  if (!SUPABASE_URL) return null;
  const auth = req.headers.get('Authorization');
  if (!auth) return null;
  const anonClient = createClient(
    SUPABASE_URL,
    Deno.env.get('SUPABASE_ANON_KEY') ?? '',
    { auth: { persistSession: false }, global: { headers: { Authorization: auth } } },
  );
  const { data, error } = await anonClient.auth.getUser();
  if (error || !data.user) return null;
  return data.user.id;
}

export async function checkRateLimit(userId: string, feature: string): Promise<boolean> {
  if (!admin) return true;
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const { count } = await admin
    .from('mv_ai_usage')
    .select('id', { count: 'exact', head: true })
    .eq('user_id', userId)
    .eq('feature', feature)
    .gt('created_at', since);
  return (count ?? 0) < RATE_LIMIT_PER_DAY;
}

export async function logUsage(params: {
  userId: string;
  feature: string;
  cached: boolean;
  promptChars: number;
  responseChars: number;
}): Promise<void> {
  if (!admin) return;
  await admin.from('mv_ai_usage').insert({
    user_id: params.userId,
    feature: params.feature,
    cached: params.cached,
    prompt_chars: params.promptChars,
    response_chars: params.responseChars,
  });
}

export async function readCache<T>(key: string): Promise<T | null> {
  if (!admin) return null;
  const { data } = await admin
    .from('mv_ai_cache')
    .select('payload')
    .eq('cache_key', key)
    .maybeSingle();
  return (data?.payload as T) ?? null;
}

export async function writeCache(key: string, feature: string, payload: unknown): Promise<void> {
  if (!admin) return;
  await admin.from('mv_ai_cache').upsert({
    cache_key: key,
    feature,
    payload,
  });
}

export async function sha256(input: string): Promise<string> {
  const data = new TextEncoder().encode(input);
  const hash = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hash))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export type GeminiResponseSchema = Record<string, unknown>;

export async function callGemini(params: {
  systemPrompt: string;
  userPrompt: string;
  responseSchema?: GeminiResponseSchema;
  temperature?: number;
}): Promise<string> {
  if (!GEMINI_API_KEY) {
    throw new Error('GEMINI_API_KEY is not configured');
  }
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${GEMINI_API_KEY}`;
  const body = {
    contents: [{ role: 'user', parts: [{ text: params.userPrompt }] }],
    systemInstruction: { parts: [{ text: params.systemPrompt }] },
    generationConfig: {
      temperature: params.temperature ?? 0.7,
      maxOutputTokens: 600,
      ...(params.responseSchema
        ? { responseMimeType: 'application/json', responseSchema: params.responseSchema }
        : {}),
    },
  };
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Gemini ${res.status}: ${text.slice(0, 200)}`);
  }
  const json = (await res.json()) as {
    candidates?: { content?: { parts?: { text?: string }[] } }[];
  };
  return json.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
}

export function safeParseJson<T>(text: string): T | null {
  try {
    return JSON.parse(text) as T;
  } catch {
    // Strip code fences if Gemini wrapped JSON in markdown.
    const cleaned = text
      .replace(/^```(?:json)?/i, '')
      .replace(/```$/i, '')
      .trim();
    try {
      return JSON.parse(cleaned) as T;
    } catch {
      return null;
    }
  }
}
