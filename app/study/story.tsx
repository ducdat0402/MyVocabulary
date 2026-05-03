import { useLocalSearchParams } from 'expo-router';

import { StoryScreen } from '@/ui/screens/StoryScreen';

export default function StoryRoute() {
  const { deckId } = useLocalSearchParams<{ deckId?: string }>();
  return <StoryScreen deckId={deckId ?? null} />;
}
