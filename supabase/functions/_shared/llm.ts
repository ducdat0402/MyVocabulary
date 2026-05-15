/**
 * Shared LLM client for MV Edge Functions: **Anthropic (Claude)** or **Google Gemini**.
 *
 * Priority: if `ANTHROPIC_API_KEY` is set → Claude Messages API; else if `GEMINI_API_KEY` → Gemini.
 * Keys live only in Supabase Edge Function secrets, never in the mobile bundle.
 */

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.0';

const GEMINI_MODEL = Deno.env.get('GEMINI_MODEL') ?? 'gemini-2.0-flash';
const GEMINI_API_KEY = Deno.env.get('GEMINI_API_KEY') ?? '';

const ANTHROPIC_API_KEY = Deno.env.get('ANTHROPIC_API_KEY') ?? '';
const ANTHROPIC_MODEL = Deno.env.get('ANTHROPIC_MODEL') ?? 'claude-haiku-4-5-20251001';
const ANTHROPIC_VERSION = '2023-06-01';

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

export type LlmResponseSchema = Record<string, unknown>;

async function callGoogleGemini(params: {
  systemPrompt: string;
  userPrompt: string;
  responseSchema?: LlmResponseSchema;
  temperature?: number;
}): Promise<string> {
  const url =
    `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${GEMINI_API_KEY}`;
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
    throw new Error(`AI ${res.status}: ${text.slice(0, 200)}`);
  }
  const json = (await res.json()) as {
    candidates?: { content?: { parts?: { text?: string }[] } }[];
  };
  return json.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
}

async function callAnthropic(params: {
  systemPrompt: string;
  userPrompt: string;
  responseSchema?: LlmResponseSchema;
  temperature?: number;
}): Promise<string> {
  let userText = params.userPrompt;
  if (params.responseSchema) {
    userText +=
      `\n\nRespond with ONLY one JSON object (no markdown fences, no commentary). It must match this JSON Schema:\n${JSON.stringify(params.responseSchema)}`;
  }
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-api-key': ANTHROPIC_API_KEY,
      'anthropic-version': ANTHROPIC_VERSION,
    },
    body: JSON.stringify({
      model: ANTHROPIC_MODEL,
      max_tokens: 2048,
      temperature: params.temperature ?? 0.7,
      system: params.systemPrompt,
      messages: [{ role: 'user', content: [{ type: 'text', text: userText }] }],
    }),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`AI ${res.status}: ${text.slice(0, 300)}`);
  }
  const json = (await res.json()) as { content?: { type: string; text?: string }[] };
  const block = json.content?.find((c) => c.type === 'text');
  return block?.text ?? '';
}

/**
 * Unified LLM call: Claude if `ANTHROPIC_API_KEY` is set, otherwise Gemini if `GEMINI_API_KEY` is set.
 */
export async function callLlm(params: {
  systemPrompt: string;
  userPrompt: string;
  responseSchema?: LlmResponseSchema;
  temperature?: number;
}): Promise<string> {
  if (ANTHROPIC_API_KEY) {
    return await callAnthropic(params);
  }
  if (GEMINI_API_KEY) {
    return await callGoogleGemini(params);
  }
  throw new Error('No LLM API key: set ANTHROPIC_API_KEY and/or GEMINI_API_KEY in Edge Function secrets');
}

export function safeParseJson<T>(text: string): T | null {
  try {
    return JSON.parse(text) as T;
  } catch {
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
