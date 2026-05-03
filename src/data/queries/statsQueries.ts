import { useQuery } from '@tanstack/react-query';

import {
  loadDailyBuckets,
  loadStreak,
  loadTotals,
  loadWeakWords,
} from '@/domain/stats/statsService';

const KEYS = {
  buckets: (days: number) => ['stats', 'buckets', days] as const,
  streak: ['stats', 'streak'] as const,
  weak: (limit: number) => ['stats', 'weak', limit] as const,
  totals: ['stats', 'totals'] as const,
};

export function useDailyBucketsQuery(days = 14) {
  return useQuery({
    queryKey: KEYS.buckets(days),
    queryFn: () => loadDailyBuckets(days),
    staleTime: 1000 * 30,
  });
}

export function useStreakQuery() {
  return useQuery({
    queryKey: KEYS.streak,
    queryFn: () => loadStreak(),
    staleTime: 1000 * 60,
  });
}

export function useWeakWordsQuery(limit = 8) {
  return useQuery({
    queryKey: KEYS.weak(limit),
    queryFn: () => loadWeakWords(limit),
    staleTime: 1000 * 30,
  });
}

export function useTotalsQuery() {
  return useQuery({
    queryKey: KEYS.totals,
    queryFn: () => loadTotals(),
    staleTime: 1000 * 30,
  });
}
