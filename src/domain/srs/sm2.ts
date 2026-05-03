/**
 * SuperMemo 2 (SM-2) algorithm - faithful implementation.
 *
 * Inputs:
 *   - state: { ease, intervalDays, repetitions } where ease defaults to 2.5
 *   - quality: 0..5, the user's recall self-rating
 *
 * Output: next state + nextDueAt (ms epoch).
 *
 * References:
 *   https://en.wikipedia.org/wiki/SuperMemo#Description_of_SM-2_algorithm
 */

export const DEFAULT_EASE = 2.5;
export const MIN_EASE = 1.3;
export const DAY_MS = 24 * 60 * 60 * 1000;

export type SrsState = {
  ease: number;
  intervalDays: number;
  repetitions: number;
};

export type SrsReviewResult = {
  state: SrsState;
  nextDueAt: number;
};

export const fresh = (): SrsState => ({
  ease: DEFAULT_EASE,
  intervalDays: 0,
  repetitions: 0,
});

export function review(prev: SrsState, quality: number, now: number = Date.now()): SrsReviewResult {
  const q = clamp(quality, 0, 5);

  let { ease, intervalDays, repetitions } = prev;

  if (q < 3) {
    // Failure: restart repetition count, ease still degrades a bit.
    repetitions = 0;
    intervalDays = 1;
  } else {
    repetitions += 1;
    if (repetitions === 1) intervalDays = 1;
    else if (repetitions === 2) intervalDays = 6;
    else intervalDays = Math.round(intervalDays * ease);
  }

  ease = ease + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02));
  if (ease < MIN_EASE) ease = MIN_EASE;

  return {
    state: { ease, intervalDays, repetitions },
    nextDueAt: now + intervalDays * DAY_MS,
  };
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}
