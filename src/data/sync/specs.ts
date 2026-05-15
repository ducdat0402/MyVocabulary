import { decks, words, reviewLogs, quizSessions, feynmanAttempts, stories } from '../db/schema';
import type { Deck, Word, ReviewLog, QuizSession, FeynmanAttempt, Story } from '../db/schema';
import type { SyncTableSpec } from './types';

const toIsoOrNull = (ms: number | null | undefined): string | null =>
  ms == null ? null : new Date(ms).toISOString();

const fromIso = (iso: string | null | undefined): number | null =>
  iso == null ? null : new Date(iso).getTime();

const fromIsoRequired = (iso: string | null | undefined, fallback: number): number =>
  iso == null ? fallback : new Date(iso).getTime();

export const deckSpec: SyncTableSpec<Deck> = {
  name: 'decks',
  table: decks,
  localTable: 'decks',
  remote: 'mv_decks',
  order: 1,
  watermark: 'updated_at',
  toRemote: (row, userId) => ({
    id: row.id,
    user_id: userId,
    name: row.name,
    description: row.description,
    color: row.color,
    lang_from: row.langFrom,
    lang_to: row.langTo,
    created_at: toIsoOrNull(row.createdAt),
    updated_at: toIsoOrNull(row.updatedAt),
    deleted_at: toIsoOrNull(row.deletedAt),
  }),
  fromRemote: (r) => ({
    id: String(r.id),
    userId: (r.user_id as string | null) ?? null,
    name: String(r.name),
    description: (r.description as string | null) ?? null,
    color: String(r.color ?? '#4F46E5'),
    langFrom: String(r.lang_from ?? 'en'),
    langTo: String(r.lang_to ?? 'vi'),
    createdAt: fromIsoRequired(r.created_at as string | null, Date.now()),
    updatedAt: fromIsoRequired(r.updated_at as string | null, Date.now()),
    deletedAt: fromIso(r.deleted_at as string | null),
    dirty: false,
  }),
};

export const wordSpec: SyncTableSpec<Word> = {
  name: 'words',
  table: words,
  localTable: 'words',
  remote: 'mv_words',
  order: 2,
  watermark: 'updated_at',
  toRemote: (row, userId) => ({
    id: row.id,
    deck_id: row.deckId,
    user_id: userId,
    term: row.term,
    ipa: row.ipa,
    part_of_speech: row.partOfSpeech,
    definition_en: row.definitionEn,
    definition_vi: row.definitionVi,
    image_url: row.imageUrl,
    audio_tts_url: row.audioTtsUrl,
    audio_user_url: row.audioUserUrl,
    mnemonic: row.mnemonic,
    ai_mnemonic: row.aiMnemonic,
    user_story: row.userStory,
    examples_json: row.examplesJson ? JSON.parse(row.examplesJson) : null,
    collocations_json: row.collocationsJson ? JSON.parse(row.collocationsJson) : null,
    created_at: toIsoOrNull(row.createdAt),
    updated_at: toIsoOrNull(row.updatedAt),
    deleted_at: toIsoOrNull(row.deletedAt),
  }),
  fromRemote: (r) => ({
    id: String(r.id),
    deckId: String(r.deck_id),
    userId: (r.user_id as string | null) ?? null,
    term: String(r.term),
    ipa: (r.ipa as string | null) ?? null,
    partOfSpeech: (r.part_of_speech as string | null) ?? null,
    definitionEn: (r.definition_en as string | null) ?? null,
    definitionVi: (r.definition_vi as string | null) ?? null,
    imageUrl: (r.image_url as string | null) ?? null,
    audioTtsUrl: (r.audio_tts_url as string | null) ?? null,
    audioUserUrl: (r.audio_user_url as string | null) ?? null,
    mnemonic: (r.mnemonic as string | null) ?? null,
    aiMnemonic: (r.ai_mnemonic as string | null) ?? null,
    userStory: (r.user_story as string | null) ?? null,
    examplesJson: r.examples_json ? JSON.stringify(r.examples_json) : null,
    collocationsJson: r.collocations_json ? JSON.stringify(r.collocations_json) : null,
    createdAt: fromIsoRequired(r.created_at as string | null, Date.now()),
    updatedAt: fromIsoRequired(r.updated_at as string | null, Date.now()),
    deletedAt: fromIso(r.deleted_at as string | null),
    dirty: false,
  }),
};

export const reviewLogSpec: SyncTableSpec<ReviewLog> = {
  name: 'review_logs',
  table: reviewLogs,
  localTable: 'review_logs',
  remote: 'mv_review_logs',
  order: 3,
  watermark: 'reviewed_at',
  toRemote: (row, userId) => ({
    id: row.id,
    word_id: row.wordId,
    user_id: userId,
    // Postgres `mv_review_logs.quality_0_5` ↔ local `review_logs.quality`
    quality_0_5: row.quality,
    ease: row.ease,
    interval_days: row.intervalDays,
    repetitions: row.repetitions,
    scheduled_for: toIsoOrNull(row.scheduledFor),
    reviewed_at: toIsoOrNull(row.reviewedAt),
    quiz_type: row.quizType,
  }),
  fromRemote: (r) => ({
    id: String(r.id),
    wordId: String(r.word_id),
    userId: (r.user_id as string | null) ?? null,
    quality: Number(
      (r as { quality_0_5?: number | null; quality?: number | null }).quality_0_5 ??
        (r as { quality?: number | null }).quality ??
        3,
    ),
    ease: Number(r.ease),
    intervalDays: Number(r.interval_days),
    repetitions: Number(r.repetitions),
    scheduledFor: fromIsoRequired(r.scheduled_for as string | null, Date.now()),
    reviewedAt: fromIsoRequired(r.reviewed_at as string | null, Date.now()),
    quizType: (r.quiz_type as string | null) ?? null,
    dirty: false,
  }),
};

export const quizSessionSpec: SyncTableSpec<QuizSession> = {
  name: 'quiz_sessions',
  table: quizSessions,
  localTable: 'quiz_sessions',
  remote: 'mv_quiz_sessions',
  order: 3,
  watermark: 'started_at',
  toRemote: (row, userId) => ({
    id: row.id,
    user_id: userId,
    deck_ids_json: row.deckIdsJson ? JSON.parse(row.deckIdsJson) : null,
    started_at: toIsoOrNull(row.startedAt),
    ended_at: toIsoOrNull(row.endedAt),
    total: row.total,
    correct: row.correct,
    types_json: row.typesJson ? JSON.parse(row.typesJson) : null,
  }),
  fromRemote: (r) => ({
    id: String(r.id),
    userId: (r.user_id as string | null) ?? null,
    deckIdsJson: r.deck_ids_json ? JSON.stringify(r.deck_ids_json) : null,
    startedAt: fromIsoRequired(r.started_at as string | null, Date.now()),
    endedAt: fromIso(r.ended_at as string | null),
    total: Number(r.total ?? 0),
    correct: Number(r.correct ?? 0),
    typesJson: r.types_json ? JSON.stringify(r.types_json) : null,
    dirty: false,
  }),
};

export const feynmanSpec: SyncTableSpec<FeynmanAttempt> = {
  name: 'feynman_attempts',
  table: feynmanAttempts,
  localTable: 'feynman_attempts',
  remote: 'mv_feynman_attempts',
  order: 3,
  watermark: 'created_at',
  toRemote: (row, userId) => ({
    id: row.id,
    word_id: row.wordId,
    user_id: userId,
    user_explanation: row.userExplanation,
    ai_feedback: row.aiFeedback,
    score: row.score,
    created_at: toIsoOrNull(row.createdAt),
  }),
  fromRemote: (r) => ({
    id: String(r.id),
    wordId: String(r.word_id),
    userId: (r.user_id as string | null) ?? null,
    userExplanation: String(r.user_explanation),
    aiFeedback: (r.ai_feedback as string | null) ?? null,
    score: r.score == null ? null : Number(r.score),
    createdAt: fromIsoRequired(r.created_at as string | null, Date.now()),
    dirty: false,
  }),
};

export const storySpec: SyncTableSpec<Story> = {
  name: 'stories',
  table: stories,
  localTable: 'stories',
  remote: 'mv_stories',
  order: 3,
  watermark: 'created_at',
  toRemote: (row, userId) => ({
    id: row.id,
    user_id: userId,
    level: row.level,
    body_md: row.bodyMd,
    words_used_json: row.wordsUsedJson ? JSON.parse(row.wordsUsedJson) : null,
    created_at: toIsoOrNull(row.createdAt),
  }),
  fromRemote: (r) => ({
    id: String(r.id),
    userId: (r.user_id as string | null) ?? null,
    level: (r.level as string | null) ?? null,
    bodyMd: String(r.body_md),
    wordsUsedJson: r.words_used_json ? JSON.stringify(r.words_used_json) : null,
    createdAt: fromIsoRequired(r.created_at as string | null, Date.now()),
    dirty: false,
  }),
};

export const ALL_SPECS: SyncTableSpec<any>[] = [
  deckSpec,
  wordSpec,
  reviewLogSpec,
  quizSessionSpec,
  feynmanSpec,
  storySpec,
].sort((a, b) => a.order - b.order);
