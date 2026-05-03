/**
 * Pure stats helpers used by the Stats screen and Skia charts.
 *
 * All inputs are plain arrays so they're trivial to unit-test, and we keep
 * SQLite I/O in `statsService.ts` adjacent to this module.
 */

import { startOfDay } from 'date-fns';

export type ReviewLogPoint = {
  reviewedAt: number;
  quality: number; // 0..5
  wordId: string;
};

export type DailyBucket = {
  /** Unix ms at start-of-day. */
  day: number;
  reviewed: number;
  correct: number; // quality >= 3
  retentionPct: number; // 0..1
};

export function bucketByDay(logs: ReviewLogPoint[], days = 14): DailyBucket[] {
  const buckets = new Map<number, DailyBucket>();
  const today = startOfDay(new Date()).getTime();
  const startMs = today - (days - 1) * 24 * 60 * 60 * 1000;

  for (let i = 0; i < days; i++) {
    const day = startMs + i * 24 * 60 * 60 * 1000;
    buckets.set(day, { day, reviewed: 0, correct: 0, retentionPct: 0 });
  }

  for (const log of logs) {
    const day = startOfDay(new Date(log.reviewedAt)).getTime();
    const b = buckets.get(day);
    if (!b) continue;
    b.reviewed += 1;
    if (log.quality >= 3) b.correct += 1;
  }

  return Array.from(buckets.values())
    .map((b) => ({
      ...b,
      retentionPct: b.reviewed === 0 ? 0 : b.correct / b.reviewed,
    }))
    .sort((a, b) => a.day - b.day);
}

/**
 * Streak = number of consecutive days, ending today, where the user did
 * at least one review. A no-review yesterday with reviews today resets to 1.
 */
export function calcStreak(logs: ReviewLogPoint[]): { current: number; longest: number } {
  if (logs.length === 0) return { current: 0, longest: 0 };
  const days = new Set<number>();
  for (const l of logs) days.add(startOfDay(new Date(l.reviewedAt)).getTime());

  let current = 0;
  let cursor = startOfDay(new Date()).getTime();
  while (days.has(cursor)) {
    current += 1;
    cursor -= 24 * 60 * 60 * 1000;
  }

  // Longest streak: scan sorted unique days.
  const sorted = Array.from(days).sort((a, b) => a - b);
  let longest = 0;
  let run = 0;
  let prev = 0;
  for (const d of sorted) {
    if (prev === 0 || d - prev === 24 * 60 * 60 * 1000) {
      run += 1;
    } else {
      run = 1;
    }
    if (run > longest) longest = run;
    prev = d;
  }
  return { current, longest };
}

export type WordPerformance = {
  wordId: string;
  reviewed: number;
  failures: number;
  failureRate: number;
};

/**
 * Words ranked by how often the user fails them. Used by the "Weak words"
 * radar on the Stats screen and by Phase 7 notifications to suggest focus.
 */
export function rankWeakWords(logs: ReviewLogPoint[], limit = 10): WordPerformance[] {
  const map = new Map<string, WordPerformance>();
  for (const log of logs) {
    let p = map.get(log.wordId);
    if (!p) {
      p = { wordId: log.wordId, reviewed: 0, failures: 0, failureRate: 0 };
      map.set(log.wordId, p);
    }
    p.reviewed += 1;
    if (log.quality < 3) p.failures += 1;
  }
  for (const p of map.values()) {
    p.failureRate = p.reviewed === 0 ? 0 : p.failures / p.reviewed;
  }
  return Array.from(map.values())
    .filter((p) => p.reviewed >= 2 && p.failures > 0)
    .sort((a, b) => b.failureRate - a.failureRate || b.failures - a.failures)
    .slice(0, limit);
}
