import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { wordRepository, type WordInput } from '../repositories';
import { deckQueryKeys } from './deckQueries';

const KEYS = {
  all: ['words'] as const,
  byDeck: (deckId: string, search?: string) => [...KEYS.all, 'byDeck', deckId, search ?? ''] as const,
  detail: (id: string) => [...KEYS.all, 'detail', id] as const,
};

export function useWordsByDeckQuery(deckId: string | undefined, search?: string) {
  return useQuery({
    queryKey: KEYS.byDeck(deckId ?? '__none__', search),
    queryFn: () => (deckId ? wordRepository.listByDeck({ deckId, search }) : Promise.resolve([])),
    enabled: !!deckId,
  });
}

export function useWordQuery(id: string | undefined) {
  return useQuery({
    queryKey: KEYS.detail(id ?? '__none__'),
    queryFn: () => (id ? wordRepository.getById(id) : Promise.resolve(null)),
    enabled: !!id,
  });
}

export function useCreateWordMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: WordInput) => wordRepository.create(input),
    onSuccess: (_, { deckId }) => {
      qc.invalidateQueries({ queryKey: KEYS.all });
      qc.invalidateQueries({ queryKey: deckQueryKeys.list() });
      qc.invalidateQueries({ queryKey: deckQueryKeys.detail(deckId) });
    },
  });
}

export function useUpdateWordMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: WordInput }) =>
      wordRepository.update(id, input),
    onSuccess: (_, { id, input }) => {
      qc.invalidateQueries({ queryKey: KEYS.detail(id) });
      qc.invalidateQueries({ queryKey: KEYS.all });
      qc.invalidateQueries({ queryKey: deckQueryKeys.detail(input.deckId) });
    },
  });
}

export function useDeleteWordMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id }: { id: string; deckId: string }) => wordRepository.softDelete(id),
    onSuccess: (_, { deckId }) => {
      qc.invalidateQueries({ queryKey: KEYS.all });
      qc.invalidateQueries({ queryKey: deckQueryKeys.list() });
      qc.invalidateQueries({ queryKey: deckQueryKeys.detail(deckId) });
    },
  });
}

export const wordQueryKeys = KEYS;
