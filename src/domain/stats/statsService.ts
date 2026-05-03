import { rawDb } from '@/data/db/client';
import {
  bucketByDay,
  calcStreak,
  rankWeakWords,
  type DailyBucket,
  type ReviewLogPoint,
  type WordPerformance,
} from './calculate';

export type WeakWord = WordPerformance & {
  term: string;
  deckId: string;
  ipa: string | null;
};

export function loadReviewLogs(daysBack = 90): ReviewLogPoint[] {
  const since = Date.now() - daysBack * 24 * 60 * 60 * 1000;
  return rawDb
    .getAllSync<{ reviewed_at: number; quality: number; word_id: string }>(
      'SELECT reviewed_at, quality, word_id FROM review_logs WHERE reviewed_at >= ? ORDER BY reviewed_at DESC',
      [since],
    )
    .map((r) => ({ reviewedAt: r.reviewed_at, quality: r.quality, wordId: r.word_id }));
}

export function loadDailyBuckets(daysBack = 14): DailyBucket[] {
  const logs = loadReviewLogs(daysBack);
  return bucketByDay(logs, daysBack);
}

export function loadStreak(): { current: number; longest: number } {
  return calcStreak(loadReviewLogs(180));
}

export function loadWeakWords(limit = 8): WeakWord[] {
  const ranked = rankWeakWords(loadReviewLogs(30), limit);
  if (ranked.length === 0) return [];
  const ids = ranked.map((r) => r.wordId);
  const placeholders = ids.map(() => '?').join(',');
  const rows = rawDb.getAllSync<{
    id: string;
    term: string;
    deck_id: string;
    ipa: string | null;
  }>(`SELECT id, term, deck_id, ipa FROM words WHERE id IN (${placeholders})`, ids);
  const byId = new Map(rows.map((r) => [r.id, r]));
  return ranked
    .map((p) => {
      const w = byId.get(p.wordId);
      if (!w) return null;
      return { ...p, term: w.term, deckId: w.deck_id, ipa: w.ipa };
    })
    .filter((x): x is WeakWord => !!x);
}

export type SessionTotals = {
  totalReviews: number;
  retentionPct: number;
  reviewsToday: number;
};

export function loadTotals(): SessionTotals {
  const totals = rawDb.getFirstSync<{ total: number; correct: number }>(
    'SELECT COUNT(*) AS total, SUM(CASE WHEN quality >= 3 THEN 1 ELSE 0 END) AS correct FROM review_logs',
  );
  const total = totals?.total ?? 0;
  const correct = Number(totals?.correct ?? 0);

  const since = Date.now() - 24 * 60 * 60 * 1000;
  const today = rawDb.getFirstSync<{ n: number }>(
    'SELECT COUNT(*) AS n FROM review_logs WHERE reviewed_at >= ?',
    [since],
  );

  return {
    totalReviews: total,
    retentionPct: total === 0 ? 0 : correct / total,
    reviewsToday: today?.n ?? 0,
  };
}
