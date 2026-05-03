import { useQuery } from '@tanstack/react-query';

import { lookupWord } from '@/data/api/dictionary';
import { fetchRelations } from '@/data/api/datamuse';

export function useDictionaryQuery(term: string) {
  const cleaned = term.trim();
  return useQuery({
    queryKey: ['dictionary', cleaned.toLowerCase()],
    queryFn: () => lookupWord(cleaned),
    enabled: cleaned.length > 1,
    staleTime: 1000 * 60 * 60,
  });
}

export function useRelationsQuery(term: string) {
  const cleaned = term.trim();
  return useQuery({
    queryKey: ['relations', cleaned.toLowerCase()],
    queryFn: () => fetchRelations(cleaned),
    enabled: cleaned.length > 1,
    staleTime: 1000 * 60 * 60 * 24,
  });
}
