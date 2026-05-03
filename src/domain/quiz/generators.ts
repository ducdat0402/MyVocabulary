import { newId } from '@/utils/id';
import type { Word } from '@/data/db/schema';
import type { Question, QuizMode } from './types';

const CLOZE_TOKEN = '_____';

const norm = (s: string) => s.trim().toLowerCase();

/**
 * Decide which modes this word can support given the data captured during
 * encoding. A word with no image can't be quizzed by image; without a personal
 * story we skip cloze_personal. We never silently drop a word - we just give
 * it fewer eligible modes so the engine can pick from interleaved options.
 */
export function eligibleModes(word: Word): QuizMode[] {
  const modes: QuizMode[] = [];
  if (word.definitionVi || word.definitionEn) modes.push('type_from_definition');
  modes.push('type_from_audio');
  if (word.imageUrl) modes.push('type_from_image');
  if (word.userStory && word.userStory.trim().length >= 12) modes.push('cloze_personal');
  // Try to find an example sentence containing the word for context cloze.
  const examples = parseExamples(word.examplesJson);
  if (examples.some((s) => containsTerm(s, word.term))) {
    modes.push('cloze_context');
  }
  modes.push('feynman');
  modes.push('speak');
  return modes;
}

export function buildQuestion(word: Word, mode: QuizMode): Question | null {
  const answer = norm(word.term);
  const base = { id: newId(), wordId: word.id, answer };
  switch (mode) {
    case 'type_from_definition': {
      const prompt = word.definitionVi || word.definitionEn;
      if (!prompt) return null;
      return {
        ...base,
        mode,
        prompt,
        hint: word.partOfSpeech ?? undefined,
      };
    }
    case 'type_from_audio':
      return { ...base, mode, speakText: word.term };
    case 'type_from_image':
      if (!word.imageUrl) return null;
      return { ...base, mode, imageUrl: word.imageUrl, hint: word.partOfSpeech ?? undefined };
    case 'cloze_personal': {
      if (!word.userStory) return null;
      const sentence = redactTerm(word.userStory, word.term);
      if (!sentence) return null;
      return { ...base, mode, sentence };
    }
    case 'cloze_context': {
      const examples = parseExamples(word.examplesJson);
      const found = examples.find((s) => containsTerm(s, word.term));
      if (!found) return null;
      const sentence = redactTerm(found, word.term);
      if (!sentence) return null;
      return { ...base, mode, sentence };
    }
    case 'feynman':
      return {
        ...base,
        mode,
        prompt: word.definitionEn || word.definitionVi || `Explain "${word.term}" in your own words.`,
      };
    case 'speak':
      return { ...base, mode, speakText: word.term };
  }
}

function parseExamples(json: string | null | undefined): string[] {
  if (!json) return [];
  try {
    const v = JSON.parse(json);
    return Array.isArray(v) ? v.filter((s): s is string => typeof s === 'string') : [];
  } catch {
    return [];
  }
}

function containsTerm(sentence: string, term: string): boolean {
  const s = sentence.toLowerCase();
  const t = term.toLowerCase();
  return s.includes(t);
}

function redactTerm(sentence: string, term: string): string | null {
  const lower = sentence.toLowerCase();
  const t = term.toLowerCase();
  const idx = lower.indexOf(t);
  if (idx === -1) return null;
  return sentence.slice(0, idx) + CLOZE_TOKEN + sentence.slice(idx + t.length);
}
