import { useLocalSearchParams } from 'expo-router';

import { WordEditor } from '@/ui/screens/WordEditor';

export default function WordRoute() {
  const { id, deckId } = useLocalSearchParams<{ id: string; deckId?: string }>();

  if (!id || id === 'new') {
    if (!deckId) {
      throw new Error('deckId is required when creating a word');
    }
    return <WordEditor mode="create" deckId={deckId} />;
  }
  return <WordEditor mode="edit" wordId={id} />;
}
