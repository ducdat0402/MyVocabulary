import { useLocalSearchParams } from 'expo-router';

import { QuizScreen } from '@/ui/screens/QuizScreen';

export default function QuizRoute() {
  const { deckId } = useLocalSearchParams<{ deckId?: string }>();
  return <QuizScreen deckId={deckId ?? null} />;
}
