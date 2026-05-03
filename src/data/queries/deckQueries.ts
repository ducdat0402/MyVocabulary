import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { deckRepository, type DeckInput } from '../repositories';

const KEYS = {
  all: ['decks'] as const,
  list: () => [...KEYS.all, 'list'] as const,
  detail: (id: string) => [...KEYS.all, 'detail', id] as const,
};

export function useDecksQuery() {
  return useQuery({
    queryKey: KEYS.list(),
    queryFn: () => deckRepository.list(),
  });
}

export function useDeckQuery(id: string | undefined) {
  return useQuery({
    queryKey: KEYS.detail(id ?? '__none__'),
    queryFn: () => (id ? deckRepository.getById(id) : Promise.resolve(null)),
    enabled: !!id,
  });
}

export function useCreateDeckMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: DeckInput) => deckRepository.create(input),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEYS.all }),
  });
}

export function useUpdateDeckMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, patch }: { id: string; patch: Partial<DeckInput> }) =>
      deckRepository.update(id, patch),
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: KEYS.list() });
      qc.invalidateQueries({ queryKey: KEYS.detail(id) });
    },
  });
}

export function useDeleteDeckMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deckRepository.softDelete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEYS.all }),
  });
}

export const deckQueryKeys = KEYS;
