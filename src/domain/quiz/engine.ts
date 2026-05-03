import { newId } from '@/utils/id';
import type { Word } from '@/data/db/schema';
import { buildQuestion, eligibleModes } from './generators';
import { createRng, shuffle } from './rng';
import type {
  BuildSessionOptions,
  GradeOutcome,
  Question,
  QuizMode,
  QuizSession,
} from './types';
import { QUIZ_MODES } from './types';

const DEFAULT_SIZE = 12;

/**
 * Build a quiz session that interleaves modes. We do NOT group all type-from-
 * definition questions together; that would defeat interleaving. Instead, for
 * every word we pick one eligible mode at random, then shuffle the resulting
 * questions globally so two questions for the same word land far apart in the
 * sequence (when there's enough material to do so).
 */
export function buildSession(
  words: Word[],
  options: BuildSessionOptions = {},
): QuizSession {
  const seed = options.seed ?? Date.now() & 0xffffffff;
  const rng = createRng(seed);
  const allowedModes = (options.modes ?? QUIZ_MODES) as readonly QuizMode[];
  const target = options.size ?? DEFAULT_SIZE;

  // Pool of (word, mode) candidates - shuffled then trimmed.
  type Candidate = { word: Word; mode: QuizMode };
  const candidates: Candidate[] = [];
  for (const w of words) {
    const eligible = eligibleModes(w).filter((m) => allowedModes.includes(m));
    for (const m of eligible) candidates.push({ word: w, mode: m });
  }

  const shuffled = shuffle(candidates, rng);

  // Greedily pick keeping word-level diversity: skip if we already used this
  // word recently. Loop twice to allow same word to appear with a different mode.
  const questions: Question[] = [];
  const recentlyUsed: string[] = []; // word ids in last RECENT_WINDOW positions
  const RECENT_WINDOW = 3;

  for (const c of shuffled) {
    if (questions.length >= target) break;
    if (recentlyUsed.includes(c.word.id)) continue;
    const q = buildQuestion(c.word, c.mode);
    if (!q) continue;
    questions.push(q);
    recentlyUsed.push(c.word.id);
    if (recentlyUsed.length > RECENT_WINDOW) recentlyUsed.shift();
  }

  // If we still need more questions, allow word repeats (different mode).
  // Still avoid back-to-back same-word slots to preserve interleaving.
  if (questions.length < target) {
    for (const c of shuffled) {
      if (questions.length >= target) break;
      const last = questions[questions.length - 1];
      if (last && last.wordId === c.word.id) continue;
      const lastQForWord = [...questions].reverse().find((q) => q.wordId === c.word.id);
      if (lastQForWord && lastQForWord.mode === c.mode) continue;
      const q = buildQuestion(c.word, c.mode);
      if (!q) continue;
      questions.push(q);
    }
  }

  return {
    id: newId(),
    startedAt: Date.now(),
    questions,
  };
}

/**
 * Grade a typing/cloze answer. Tolerant of trailing punctuation, case, and
 * obvious typos within edit-distance 1 for words >= 4 chars.
 */
export function gradeTyping(question: Question, raw: string): GradeOutcome {
  const expected = question.answer.toLowerCase().trim();
  const actual = raw
    .toLowerCase()
    .trim()
    .replace(/[.,!?;:'"]+$/g, '')
    .replace(/^[.,!?;:'"]+/, '');

  if (!actual) return { correct: false, quality: 0 };

  if (actual === expected) return { correct: true, quality: 5 };

  if (expected.length >= 4 && levenshtein(actual, expected) === 1) {
    return {
      correct: true,
      quality: 4,
      feedback: `Close - the canonical spelling is "${expected}".`,
    };
  }

  return {
    correct: false,
    quality: actual.startsWith(expected.slice(0, 2)) ? 1 : 0,
    feedback: `Expected "${expected}".`,
  };
}

/**
 * Stub grade for Feynman mode - the real grading lives in Phase 6 (Gemini).
 * For now we mark non-empty answers as correct with quality 3 so the SRS still
 * receives data.
 */
export function gradeFeynman(_q: Question, raw: string): GradeOutcome {
  const trimmed = raw.trim();
  if (trimmed.length < 12) {
    return { correct: false, quality: 1, feedback: 'Try a fuller explanation (12+ chars).' };
  }
  return {
    correct: true,
    quality: 3,
    feedback: 'Saved. AI grading arrives in Phase 6.',
  };
}

/** Stub grade for Speak mode pending speech-to-text integration. */
export function gradeSpeak(question: Question, raw: string): GradeOutcome {
  if (!raw.trim()) {
    return { correct: false, quality: 0, feedback: 'No speech detected.' };
  }
  return gradeTyping(question, raw);
}

function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;
  const prev = new Array<number>(n + 1);
  const curr = new Array<number>(n + 1);
  for (let j = 0; j <= n; j++) prev[j] = j;
  for (let i = 1; i <= m; i++) {
    curr[0] = i;
    for (let j = 1; j <= n; j++) {
      const cost = a.charCodeAt(i - 1) === b.charCodeAt(j - 1) ? 0 : 1;
      curr[j] = Math.min(
        (curr[j - 1] ?? 0) + 1,
        (prev[j] ?? 0) + 1,
        (prev[j - 1] ?? 0) + cost,
      );
    }
    for (let j = 0; j <= n; j++) prev[j] = curr[j] ?? 0;
  }
  return prev[n] ?? 0;
}
