import { View } from 'react-native';
import { useRouter } from 'expo-router';

import { Screen, Card, Text, Button } from '@/ui/components';
import { useDecksQuery } from '@/data/queries/deckQueries';
import { useDueCountQuery } from '@/data/queries/srsQueries';

export default function HomeScreen() {
  const router = useRouter();
  const decks = useDecksQuery();
  const due = useDueCountQuery();

  const totalDecks = decks.data?.length ?? 0;
  const totalWords = (decks.data ?? []).reduce((s, d) => s + d.wordCount, 0);
  const dueCount = due.data ?? 0;

  return (
    <Screen scroll>
      <View className="gap-4">
        <View>
          <Text variant="caption" tone="muted">
            Welcome to
          </Text>
          <Text variant="display">My Vocabulary</Text>
          <Text tone="muted" className="mt-1">
            Learn faster by encoding words the way your brain actually remembers.
          </Text>
        </View>

        <View className="flex-row gap-3">
          <Card className="flex-1">
            <Text variant="caption" tone="muted">
              Decks
            </Text>
            <Text variant="display" className="mt-1">
              {totalDecks}
            </Text>
          </Card>
          <Card className="flex-1">
            <Text variant="caption" tone="muted">
              Words
            </Text>
            <Text variant="display" className="mt-1">
              {totalWords}
            </Text>
          </Card>
          <Card className="flex-1">
            <Text variant="caption" tone="muted">
              Due
            </Text>
            <Text variant="display" className="mt-1">
              {dueCount}
            </Text>
          </Card>
        </View>

        <Card>
          <Text variant="h3">{dueCount > 0 ? `${dueCount} word${dueCount === 1 ? '' : 's'} ready` : 'Nothing scheduled'}</Text>
          <Text tone="muted" className="mt-1">
            {dueCount > 0
              ? 'SM-2 spaced repetition picks the most forgettable items first.'
              : totalWords > 0
                ? "You're caught up. Quick study below pulls a mixed batch anyway."
                : 'Create a deck and add a word to start.'}
          </Text>
          <View className="mt-4 flex-row gap-2">
            {totalWords > 0 ? (
              <Button title="Start review" variant="primary" onPress={() => router.push('/study/quiz')} />
            ) : null}
            <Button
              title="Open Decks"
              variant={totalWords > 0 ? 'secondary' : 'primary'}
              onPress={() => router.push('/(tabs)/decks')}
            />
          </View>
        </Card>

        <Card variant="subtle">
          <Text variant="caption" tone="muted">
            Why MV is different
          </Text>
          <Text variant="h3" className="mt-1">
            Layered Cognitive Learning
          </Text>
          <Text tone="muted" className="mt-2">
            Every word passes through encoding (dual coding, elaborative, mnemonic), active recall,
            spaced repetition, and reinforcement - the way memory science says it should.
          </Text>
        </Card>

        {totalWords > 0 ? (
          <Card>
            <Text variant="caption" tone="muted">
              Comprehensible Input
            </Text>
            <Text variant="h3" className="mt-1">
              Read a story with your due words
            </Text>
            <Text tone="muted" className="mt-2">
              Gemini weaves the words you are about to forget into a level-appropriate story so you
              meet them again in context.
            </Text>
            <Button
              title="Open Story Mode"
              variant="secondary"
              className="mt-4"
              onPress={() => router.push('/study/story')}
            />
          </Card>
        ) : null}
      </View>
    </Screen>
  );
}
