/**
 * MV local SQLite schema (Drizzle).
 *
 * Notes:
 * - All ids are uuid v4 strings so they survive cloud sync without remapping.
 * - Timestamps are stored as integer ms since epoch (cheap to compare, easy to sync).
 * - `deleted_at` enables tombstones (soft delete) which Phase 2 sync uses for LWW.
 * - `dirty` flag = 1 when the row needs to be pushed to cloud (Phase 2). Phase 1
 *   simply ignores it; we set it now so we don't need a schema migration later.
 */

import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';

const ts = (name: string) => integer(name, { mode: 'number' });

export const decks = sqliteTable('decks', {
  id: text('id').primaryKey(),
  userId: text('user_id'),
  name: text('name').notNull(),
  description: text('description'),
  color: text('color').notNull().default('#4F46E5'),
  langFrom: text('lang_from').notNull().default('en'),
  langTo: text('lang_to').notNull().default('vi'),
  createdAt: ts('created_at').notNull(),
  updatedAt: ts('updated_at').notNull(),
  deletedAt: ts('deleted_at'),
  dirty: integer('dirty', { mode: 'boolean' }).notNull().default(true),
});

export const words = sqliteTable('words', {
  id: text('id').primaryKey(),
  deckId: text('deck_id')
    .notNull()
    .references(() => decks.id, { onDelete: 'cascade' }),
  userId: text('user_id'),
  term: text('term').notNull(),
  ipa: text('ipa'),
  partOfSpeech: text('part_of_speech'),
  definitionEn: text('definition_en'),
  definitionVi: text('definition_vi'),
  imageUrl: text('image_url'),
  audioTtsUrl: text('audio_tts_url'),
  audioUserUrl: text('audio_user_url'),
  mnemonic: text('mnemonic'),
  aiMnemonic: text('ai_mnemonic'),
  userStory: text('user_story'),
  examplesJson: text('examples_json'),
  collocationsJson: text('collocations_json'),
  createdAt: ts('created_at').notNull(),
  updatedAt: ts('updated_at').notNull(),
  deletedAt: ts('deleted_at'),
  dirty: integer('dirty', { mode: 'boolean' }).notNull().default(true),
});

export const reviewLogs = sqliteTable('review_logs', {
  id: text('id').primaryKey(),
  wordId: text('word_id')
    .notNull()
    .references(() => words.id, { onDelete: 'cascade' }),
  userId: text('user_id'),
  quality: integer('quality').notNull(),
  ease: integer('ease', { mode: 'number' }).notNull(),
  intervalDays: integer('interval_days').notNull(),
  repetitions: integer('repetitions').notNull(),
  scheduledFor: ts('scheduled_for').notNull(),
  reviewedAt: ts('reviewed_at').notNull(),
  quizType: text('quiz_type'),
  dirty: integer('dirty', { mode: 'boolean' }).notNull().default(true),
});

export const quizSessions = sqliteTable('quiz_sessions', {
  id: text('id').primaryKey(),
  userId: text('user_id'),
  deckIdsJson: text('deck_ids_json'),
  startedAt: ts('started_at').notNull(),
  endedAt: ts('ended_at'),
  total: integer('total').notNull().default(0),
  correct: integer('correct').notNull().default(0),
  typesJson: text('types_json'),
  dirty: integer('dirty', { mode: 'boolean' }).notNull().default(true),
});

export const feynmanAttempts = sqliteTable('feynman_attempts', {
  id: text('id').primaryKey(),
  wordId: text('word_id')
    .notNull()
    .references(() => words.id, { onDelete: 'cascade' }),
  userId: text('user_id'),
  userExplanation: text('user_explanation').notNull(),
  aiFeedback: text('ai_feedback'),
  score: integer('score'),
  createdAt: ts('created_at').notNull(),
  dirty: integer('dirty', { mode: 'boolean' }).notNull().default(true),
});

export const stories = sqliteTable('stories', {
  id: text('id').primaryKey(),
  userId: text('user_id'),
  level: text('level'),
  bodyMd: text('body_md').notNull(),
  wordsUsedJson: text('words_used_json'),
  createdAt: ts('created_at').notNull(),
  dirty: integer('dirty', { mode: 'boolean' }).notNull().default(true),
});

/**
 * Sync queue is local-only. Phase 2 uses it to track mutations made offline,
 * so we can replay them against Supabase once reconnected.
 */
export const syncQueue = sqliteTable('sync_queue', {
  id: text('id').primaryKey(),
  table: text('table').notNull(),
  rowId: text('row_id').notNull(),
  op: text('op').notNull(), // 'upsert' | 'delete'
  enqueuedAt: ts('enqueued_at').notNull(),
  attempts: integer('attempts').notNull().default(0),
  lastError: text('last_error'),
});

export type Deck = typeof decks.$inferSelect;
export type NewDeck = typeof decks.$inferInsert;
export type Word = typeof words.$inferSelect;
export type NewWord = typeof words.$inferInsert;
export type ReviewLog = typeof reviewLogs.$inferSelect;
export type NewReviewLog = typeof reviewLogs.$inferInsert;
export type QuizSession = typeof quizSessions.$inferSelect;
export type NewQuizSession = typeof quizSessions.$inferInsert;
export type FeynmanAttempt = typeof feynmanAttempts.$inferSelect;
export type Story = typeof stories.$inferSelect;
export type SyncQueueRow = typeof syncQueue.$inferSelect;
