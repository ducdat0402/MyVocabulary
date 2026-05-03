import 'jsr:@supabase/functions-js/edge-runtime.d.ts';

import {
  authedUserId,
  callGemini,
  checkRateLimit,
  corsHeaders,
  jsonResponse,
  logUsage,
  readCache,
  safeParseJson,
  sha256,
  writeCache,
} from '../_shared/gemini.ts';

type Body = {
  term: string;
  partOfSpeech?: string;
  definition?: string;
};

type Result = { mnemonic: string; reason: string };

const SYSTEM = `You are a vocabulary tutor for a Vietnamese learner of English.
Generate ONE memorable mnemonic for an English word using the "Method of Loci"
or sound-alike association. Keep it under 30 words. Be vivid and a bit silly -
emotion + image cement memory. Output strict JSON only.`;

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const userId = await authedUserId(req);
    if (!userId) return jsonResponse({ error: 'unauthorized' }, { status: 401 });

    const body = (await req.json()) as Body;
    if (!body.term || body.term.length > 60) {
      return jsonResponse({ error: 'invalid term' }, { status: 400 });
    }

    const cacheKey = await sha256(`mnemonic:${body.term.toLowerCase()}:${body.definition ?? ''}`);
    const cached = await readCache<Result>(cacheKey);
    if (cached) {
      await logUsage({
        userId,
        feature: 'mnemonic',
        cached: true,
        promptChars: 0,
        responseChars: cached.mnemonic.length + cached.reason.length,
      });
      return jsonResponse({ ...cached, cached: true });
    }

    if (!(await checkRateLimit(userId, 'mnemonic'))) {
      return jsonResponse({ error: 'rate-limited' }, { status: 429 });
    }

    const prompt = `Word: "${body.term}"${body.partOfSpeech ? ` (${body.partOfSpeech})` : ''}.
${body.definition ? `Definition: ${body.definition}.` : ''}
Return JSON { "mnemonic": "...", "reason": "why this mnemonic works in 1 sentence" }.`;

    const raw = await callGemini({
      systemPrompt: SYSTEM,
      userPrompt: prompt,
      temperature: 0.85,
      responseSchema: {
        type: 'object',
        properties: {
          mnemonic: { type: 'string' },
          reason: { type: 'string' },
        },
        required: ['mnemonic', 'reason'],
      },
    });

    const parsed = safeParseJson<Result>(raw);
    if (!parsed?.mnemonic) {
      return jsonResponse({ error: 'ai-parse-failed', raw }, { status: 502 });
    }

    await writeCache(cacheKey, 'mnemonic', parsed);
    await logUsage({
      userId,
      feature: 'mnemonic',
      cached: false,
      promptChars: prompt.length,
      responseChars: parsed.mnemonic.length + parsed.reason.length,
    });

    return jsonResponse({ ...parsed, cached: false });
  } catch (e) {
    return jsonResponse({ error: String(e) }, { status: 500 });
  }
});
