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
  term: string;
  definition?: string;
  explanation: string;
};

type Result = {
  score: number; // 0..5 -> SM-2 quality
  feedback: string;
  missingPoints?: string[];
};

const SYSTEM = `You grade a Vietnamese learner's English-language explanation of a word using the
Feynman technique (explain it like to a 12-year-old). Score 0..5:
  0: blank or off-topic
  1: barely related
  2: partially correct, missing key idea
  3: roughly correct
  4: clear and accurate
  5: clear, accurate, and shows depth (origin, examples, contrast)
Be kind but honest. Output strict JSON.`;

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders });

  try {
    const userId = await authedUserId(req);
    if (!userId) return jsonResponse({ error: 'unauthorized' }, { status: 401 });

    const body = (await req.json()) as Body;
    if (!body.term || !body.explanation) {
      return jsonResponse({ error: 'term and explanation required' }, { status: 400 });
    }
    if (body.explanation.length > 1500) {
      return jsonResponse({ error: 'explanation too long' }, { status: 400 });
    }

    if (!(await checkRateLimit(userId, 'feynman'))) {
      return jsonResponse({ error: 'rate-limited' }, { status: 429 });
    }

    const prompt = `Word: "${body.term}"
${body.definition ? `Reference definition: ${body.definition}` : ''}
Learner explanation: """${body.explanation}"""
Return JSON { "score": 0-5, "feedback": "1-2 sentences for the learner", "missingPoints": ["..."] }`;

    const raw = await callGemini({
      systemPrompt: SYSTEM,
      userPrompt: prompt,
      temperature: 0.4,
      responseSchema: {
        type: 'object',
        properties: {
          score: { type: 'integer', minimum: 0, maximum: 5 },
          feedback: { type: 'string' },
          missingPoints: { type: 'array', items: { type: 'string' } },
        },
        required: ['score', 'feedback'],
      },
    });

    const parsed = safeParseJson<Result>(raw);
    if (!parsed) return jsonResponse({ error: 'ai-parse-failed', raw }, { status: 502 });

    await logUsage({
      userId,
      feature: 'feynman',
      cached: false,
      promptChars: prompt.length,
      responseChars: parsed.feedback.length,
    });

    return jsonResponse(parsed);
  } catch (e) {
    return jsonResponse({ error: String(e) }, { status: 500 });
  }
});
