import 'jsr:@supabase/functions-js/edge-runtime.d.ts';

import {
  authedUserId,
  callGemini,
  checkRateLimit,
  corsHeaders,
  jsonResponse,
  logUsage,
  safeParseJson,
} from '../_shared/gemini.ts';

type Body = {
  /** 3-8 target words to weave into the story. */
  words: string[];
  /** CEFR-style level: a1, a2, b1, b2 (default b1). */
  level?: 'a1' | 'a2' | 'b1' | 'b2';
};

type Result = {
  title: string;
  body: string; // markdown
  glossary: { term: string; definition: string }[];
};

const SYSTEM = `You generate "Comprehensible Input" stories for English learners (Krashen i+1).
Constraints:
- Length: 120-180 words.
- Vocabulary: simple, except the target words supplied.
- Embed every target word at least once - in BOLD using **markdown**.
- Story should have stakes/emotion (memory hook).
- End with a small twist or question.
- Output strict JSON.`;

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders });

  try {
    const userId = await authedUserId(req);
    if (!userId) return jsonResponse({ error: 'unauthorized' }, { status: 401 });

    const body = (await req.json()) as Body;
    if (!Array.isArray(body.words) || body.words.length < 1 || body.words.length > 12) {
      return jsonResponse({ error: 'words must be 1..12' }, { status: 400 });
    }

    if (!(await checkRateLimit(userId, 'story'))) {
      return jsonResponse({ error: 'rate-limited' }, { status: 429 });
    }

    const level = body.level ?? 'b1';
    const list = body.words.map((w) => `- ${w}`).join('\n');
    const prompt = `Level: ${level.toUpperCase()}.
Target words to weave in:
${list}

Return JSON {
  "title": "...",
  "body": "...markdown story with **bold** target words...",
  "glossary": [{"term":"...", "definition":"..."}]
}`;

    const raw = await callGemini({
      systemPrompt: SYSTEM,
      userPrompt: prompt,
      temperature: 0.9,
      responseSchema: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          body: { type: 'string' },
          glossary: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                term: { type: 'string' },
                definition: { type: 'string' },
              },
              required: ['term', 'definition'],
            },
          },
        },
        required: ['title', 'body'],
      },
    });

    const parsed = safeParseJson<Result>(raw);
    if (!parsed) return jsonResponse({ error: 'ai-parse-failed', raw }, { status: 502 });

    await logUsage({
      userId,
      feature: 'story',
      cached: false,
      promptChars: prompt.length,
      responseChars: parsed.body.length,
    });

    return jsonResponse(parsed);
  } catch (e) {
    return jsonResponse({ error: String(e) }, { status: 500 });
  }
});
