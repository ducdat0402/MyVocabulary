import { startOfDay } from 'date-fns';

import { bucketByDay, calcStreak, rankWeakWords } from '../calculate';

const day = (offset: number) => startOfDay(new Date()).getTime() + offset * 24 * 60 * 60 * 1000;

describe('stats calculate', () => {
  it('buckets reviews by local day with retention pct', () => {
    const logs = [
      { reviewedAt: day(-1) + 100, quality: 5, wordId: 'a' },
      { reviewedAt: day(-1) + 200, quality: 1, wordId: 'b' },
      { reviewedAt: day(0) + 50, quality: 4, wordId: 'a' },
    ];
    const buckets = bucketByDay(logs, 3);
    expect(buckets.length).toBe(3);
    const yesterday = buckets.find((b) => b.day === day(-1));
    expect(yesterday?.reviewed).toBe(2);
    expect(yesterday?.correct).toBe(1);
    expect(yesterday?.retentionPct).toBeCloseTo(0.5);
  });

  it('streak returns 0 when no reviews', () => {
    expect(calcStreak([])).toEqual({ current: 0, longest: 0 });
  });

  it('streak counts consecutive days ending today', () => {
    const logs = [
      { reviewedAt: day(-2) + 1, quality: 5, wordId: 'a' },
      { reviewedAt: day(-1) + 1, quality: 5, wordId: 'a' },
      { reviewedAt: day(0) + 1, quality: 5, wordId: 'a' },
    ];
    expect(calcStreak(logs).current).toBe(3);
  });

  it('streak resets on a gap', () => {
    const logs = [
      { reviewedAt: day(-3) + 1, quality: 5, wordId: 'a' },
      { reviewedAt: day(0) + 1, quality: 5, wordId: 'a' },
    ];
    const r = calcStreak(logs);
    expect(r.current).toBe(1);
    expect(r.longest).toBe(1);
  });

  it('rankWeakWords surfaces highest failure rates first', () => {
    const logs = [
      { reviewedAt: day(0), quality: 1, wordId: 'a' },
      { reviewedAt: day(0), quality: 1, wordId: 'a' },
      { reviewedAt: day(0), quality: 5, wordId: 'b' },
      { reviewedAt: day(0), quality: 5, wordId: 'b' },
      { reviewedAt: day(0), quality: 1, wordId: 'c' },
      { reviewedAt: day(0), quality: 5, wordId: 'c' },
    ];
    const ranked = rankWeakWords(logs, 5);
    expect(ranked[0]?.wordId).toBe('a');
    expect(ranked.find((r) => r.wordId === 'b')).toBeUndefined();
  });
});
