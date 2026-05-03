import { supabase } from '@/data/supabase/client';
import { createLogger } from '@/utils/logger';

const log = createLogger('ai');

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
    log.warn(`${fn} failed`, error.message);
    throw new Error(error.message ?? 'AI call failed');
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
