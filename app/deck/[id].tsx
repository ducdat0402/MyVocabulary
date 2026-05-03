import { useLocalSearchParams } from 'expo-router';

import { DeckEditor } from '@/ui/screens/DeckEditor';
import { DeckDetail } from '@/ui/screens/DeckDetail';

export default function DeckRoute() {
  const { id, edit } = useLocalSearchParams<{ id: string; edit?: string }>();

  if (!id || id === 'new') {
    return <DeckEditor mode="create" />;
  }
  if (edit === '1') {
    return <DeckEditor mode="edit" deckId={id} />;
  }
  return <DeckDetail deckId={id} />;
}
