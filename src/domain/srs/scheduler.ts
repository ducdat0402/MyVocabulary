import { rawDb } from '@/data/db/client';
import { reviewLogRepository } from '@/data/repositories';
import { fresh, review, type SrsState } from './sm2';
import type { Word } from '@/data/db/schema';

/**
 * Returns the latest SM-2 state for a word by looking up its most recent
 * review_log row. If none exists the word is "new" - SM-2 fresh state.
 */
export function loadWordState(wordId: string): SrsState {
  const row = rawDb.getFirstSync<{
    ease: number;
    interval_days: number;
    repetitions: number;
  }>(
    'SELECT ease, interval_days, repetitions FROM review_logs WHERE word_id = ? ORDER BY reviewed_at DESC LIMIT 1',
    [wordId],
  );
  if (!row) return fresh();
  return {
    ease: row.ease,
    intervalDays: row.interval_days,
    repetitions: row.repetitions,
  };
}

/**
 * Apply a new SM-2 review and persist the resulting state via review_logs.
 */
export async function recordReview(params: {
  wordId: string;
  quality: number;
  quizType?: string;
}): Promise<{ nextDueAt: number; state: SrsState }> {
  const prev = loadWordState(params.wordId);
  const r = review(prev, params.quality);
  await reviewLogRepository.append({
    wordId: params.wordId,
    quality: params.quality,
    ease: r.state.ease,
    intervalDays: r.state.intervalDays,
    repetitions: r.state.repetitions,
    scheduledFor: r.nextDueAt,
    quizType: params.quizType,
  });
  return r;
}

/**
 * Words due now: any word that either has no review log (new) or whose latest
 * scheduled_for is in the past. Returned newest-first by deck for stable UX.
 */
export function listDueWords(deckId: string | null, limit = 30): Word[] {
  const params: unknown[] = [];
  let where = "words.deleted_at IS NULL";
  if (deckId) {
    where += ' AND words.deck_id = ?';
    params.push(deckId);
  }
  const sql = `
    SELECT words.*
    FROM words
    LEFT JOIN (
      SELECT word_id, MAX(reviewed_at) AS last_at
      FROM review_logs
      GROUP BY word_id
    ) latest ON latest.word_id = words.id
    LEFT JOIN review_logs r
      ON r.word_id = words.id AND r.reviewed_at = latest.last_at
    WHERE ${where}
      AND (r.scheduled_for IS NULL OR r.scheduled_for <= ?)
    ORDER BY COALESCE(r.scheduled_for, 0) ASC, words.created_at ASC
    LIMIT ?
  `;
  params.push(Date.now(), limit);
  return rawDb.getAllSync<Record<string, unknown>>(sql, params as never).map(rowToWord);
}

export function countDueWords(deckId: string | null): number {
  const params: unknown[] = [];
  let where = "words.deleted_at IS NULL";
  if (deckId) {
    where += ' AND words.deck_id = ?';
    params.push(deckId);
  }
  const sql = `
    SELECT COUNT(*) AS n
    FROM words
    LEFT JOIN (
      SELECT word_id, MAX(reviewed_at) AS last_at
      FROM review_logs
      GROUP BY word_id
    ) latest ON latest.word_id = words.id
    LEFT JOIN review_logs r
      ON r.word_id = words.id AND r.reviewed_at = latest.last_at
    WHERE ${where}
      AND (r.scheduled_for IS NULL OR r.scheduled_for <= ?)
  `;
  params.push(Date.now());
  const row = rawDb.getFirstSync<{ n: number }>(sql, params as never);
  return row?.n ?? 0;
}

function rowToWord(r: Record<string, unknown>): Word {
  return {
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
    examplesJson: (r.examples_json as string | null) ?? null,
    collocationsJson: (r.collocations_json as string | null) ?? null,
    createdAt: Number(r.created_at),
    updatedAt: Number(r.updated_at),
    deletedAt: (r.deleted_at as number | null) ?? null,
    dirty: Boolean(r.dirty),
  };
}
