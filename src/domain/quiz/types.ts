import type { Word } from '@/data/db/schema';

/**
 * Question modes mapped to the psychology technique they exercise.
 *
 *  - type_from_definition : Active Recall (def -> retrieve term)
 *  - type_from_audio      : Production + auditory recall
 *  - type_from_image      : Dual Coding reverse (image -> term)
 *  - cloze_personal       : Elaborative recall (user's own sentence)
 *  - cloze_context        : Contextual learning (textbook example)
 *  - feynman              : Feynman technique (deferred grading -> Phase 6 AI)
 *  - speak                : Production effect (STT verification - placeholder)
 */
export const QUIZ_MODES = [
  'type_from_definition',
  'type_from_audio',
  'type_from_image',
  'cloze_personal',
  'cloze_context',
  'feynman',
  'speak',
] as const;

export type QuizMode = (typeof QUIZ_MODES)[number];

export type Question =
  | TypeFromDefinitionQ
  | TypeFromAudioQ
  | TypeFromImageQ
  | ClozePersonalQ
  | ClozeContextQ
  | FeynmanQ
  | SpeakQ;

type Base = {
  id: string;
  wordId: string;
  /** The single canonical answer string (lower-cased for comparison). */
  answer: string;
  /** Used to render the prompt header (e.g. "Type the word"). */
  mode: QuizMode;
};

export type TypeFromDefinitionQ = Base & {
  mode: 'type_from_definition';
  prompt: string;
  hint?: string;
};
export type TypeFromAudioQ = Base & {
  mode: 'type_from_audio';
  /** Term to TTS-speak; UI never shows it as text. */
  speakText: string;
};
export type TypeFromImageQ = Base & {
  mode: 'type_from_image';
  imageUrl: string;
  hint?: string;
};
export type ClozePersonalQ = Base & {
  mode: 'cloze_personal';
  /** Sentence with `_____` standing in for the word. */
  sentence: string;
};
export type ClozeContextQ = Base & {
  mode: 'cloze_context';
  sentence: string;
};
export type FeynmanQ = Base & {
  mode: 'feynman';
  prompt: string;
};
export type SpeakQ = Base & {
  mode: 'speak';
  speakText: string;
};

export type QuizSession = {
  id: string;
  startedAt: number;
  questions: Question[];
};

export type GradeOutcome = {
  correct: boolean;
  /** A 0..5 quality score for SM-2 - filled in by the SRS layer downstream. */
  quality: number;
  /** Optional feedback for the UI to show alongside the result. */
  feedback?: string;
};

export type BuildSessionOptions = {
  /** Restrict to specific modes; default = all available. */
  modes?: QuizMode[];
  /** Soft cap on total questions per session. */
  size?: number;
  /** RNG seed (testability). */
  seed?: number;
};

export type WordWithDeck = Word;
