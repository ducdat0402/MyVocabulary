# MV Edge Functions

Three Deno-based edge functions backing MV's AI features. They live next to the
mobile app so prompts version with the app.

| Function | Used by | Purpose |
| - | - | - |
| `mv-mnemonic` | WordEditor | Suggests a Method-of-Loci mnemonic for a word |
| `mv-feynman-grade` | QuizScreen (Feynman mode) | Scores a learner's plain-English explanation 0..5 with feedback |
| `mv-story` | StoryScreen | Generates a Krashen i+1 micro-story weaving the user's due words |

All three:
- Require a valid Supabase JWT (`verify_jwt: true`).
- Use the **service role** to read/write `public.mv_ai_cache` (cross-user) and
  `public.mv_ai_usage` (per-user, RLS-protected).
- Per-user/per-feature rate limit: 100 calls / 24h.
- Read prompts/system instructions from inline source so prompt changes are
  trackable in git diffs.

## LLM backend (Claude **or** Gemini)

Shared module `_shared/llm.ts` picks the provider in this order:

1. **`ANTHROPIC_API_KEY`** set → [Anthropic Messages API](https://docs.anthropic.com/en/api/messages) (Claude).
2. Else **`GEMINI_API_KEY`** set → Google Gemini `generateContent`.

If both are set, **Claude is used** (Anthropic takes priority).

### Secrets (Supabase Dashboard → Edge Functions → Secrets)

**Option A — Claude (Anthropic)** — key from [Claude Console](https://platform.claude.com/) → API keys:

```
ANTHROPIC_API_KEY=sk-ant-api03-...
ANTHROPIC_MODEL=claude-haiku-4-5-20251001   # optional; alias `claude-haiku-4-5` or `claude-sonnet-4-20250514`
```

**Option B — Gemini**

```
GEMINI_API_KEY=...
GEMINI_MODEL=gemini-2.0-flash    # optional
```

`SUPABASE_URL`, `SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` are injected
by Supabase automatically.

## Local dev

```bash
supabase functions serve --env-file .env.local
```
