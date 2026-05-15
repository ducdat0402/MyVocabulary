import { supabase } from '@/data/supabase/client';
import { createLogger } from '@/utils/logger';

const log = createLogger('ai');

async function formatFunctionsInvokeError(error: unknown): Promise<string> {
  const base = error instanceof Error ? error.message : String(error);
  const ctx = (error as { context?: { json?: () => Promise<unknown> } })?.context;
  if (ctx?.json) {
    try {
      const body = (await ctx.json()) as { error?: unknown; message?: unknown };
      if (body?.error != null) return `${base} — ${String(body.error)}`;
      if (body?.message != null) return `${base} — ${String(body.message)}`;
    } catch {
      /* ignore */
    }
  }
  return base;
}

export type MnemonicResponse = { mnemonic: string; reason: string; cached?: boolean };
export type FeynmanGradeResponse = {
  score: number;
  feedback: string;
  missingPoints?: string[];
};
export type StoryResponse = {
  title: string;
  body: string;
  glossary: { term: string; definition: string }[];
};

async function invoke<T>(fn: string, body: Record<string, unknown>): Promise<T> {
  const { data, error } = await supabase.functions.invoke<T>(fn, { body });
  if (error) {
    const detail = await formatFunctionsInvokeError(error);
    log.warn(`${fn} failed`, detail);
    throw new Error(detail);
  }
  if (!data) throw new Error('Empty response');
  return data;
}

export const ai = {
  suggestMnemonic: (input: { term: string; partOfSpeech?: string; definition?: string }) =>
    invoke<MnemonicResponse>('mv-mnemonic', input as Record<string, unknown>),

  gradeFeynman: (input: { term: string; definition?: string; explanation: string }) =>
    invoke<FeynmanGradeResponse>('mv-feynman-grade', input as Record<string, unknown>),

  generateStory: (input: { words: string[]; level?: 'a1' | 'a2' | 'b1' | 'b2' }) =>
    invoke<StoryResponse>('mv-story', input as Record<string, unknown>),
};
