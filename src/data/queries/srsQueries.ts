import { useQuery } from '@tanstack/react-query';

import { countDueWords, listDueWords } from '@/domain/srs/scheduler';

export function useDueCountQuery(deckId: string | null = null) {
  return useQuery({
    queryKey: ['srs', 'dueCount', deckId ?? 'all'],
    queryFn: () => countDueWords(deckId),
    staleTime: 1000 * 30,
  });
}

export function useDueWordsQuery(deckId: string | null, limit = 30) {
  return useQuery({
    queryKey: ['srs', 'due', deckId ?? 'all', limit],
    queryFn: () => listDueWords(deckId, limit),
  });
}
