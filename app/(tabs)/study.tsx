import { View } from 'react-native';
import { useRouter } from 'expo-router';

import { Screen, Card, Text, Button, EmptyState } from '@/ui/components';
import { useDecksQuery } from '@/data/queries/deckQueries';

export default function StudyScreen() {
  const router = useRouter();
  const decks = useDecksQuery();
  const totalWords = (decks.data ?? []).reduce((s, d) => s + d.wordCount, 0);

  const onStart = (deckId?: string) =>
    router.push({
      pathname: '/study/quiz',
      params: deckId ? { deckId } : {},
    });

  return (
    <Screen scroll>
      <View className="gap-4">
        <View>
          <Text variant="h1">Study</Text>
          <Text tone="muted">Interleaved Active Recall - 7 modes mix to keep your brain awake.</Text>
        </View>

        {totalWords === 0 ? (
          <EmptyState
            icon="leaf-outline"
            title="Add words first"
            description="The Quiz Engine needs at least a few words. The richer their encoding, the more modes unlock."
            action={<Button title="Open Decks" onPress={() => router.push('/(tabs)/decks')} />}
          />
        ) : (
          <>
            <Card>
              <Text variant="h3">Mixed practice</Text>
              <Text tone="muted" className="mt-1">
                Pull from all your decks. Modes interleave: typing, listening, image, cloze, Feynman.
              </Text>
              <Button title="Start mixed quiz" className="mt-4" onPress={() => onStart()} />
            </Card>
            <Card>
              <Text variant="h3">Story mode</Text>
              <Text tone="muted" className="mt-1">
                Comprehensible Input - read your due words inside an AI-written micro-story.
              </Text>
              <Button
                title="Open Story mode"
                variant="secondary"
                className="mt-4"
                onPress={() => router.push('/study/story')}
              />
            </Card>
            <View className="gap-2">
              <Text variant="caption" tone="muted" className="px-1">
                Or focus on one deck
              </Text>
              {(decks.data ?? []).map((d) => (
                <Card key={d.id} variant="outline">
                  <View className="flex-row items-center justify-between">
                    <View className="flex-1 pr-3">
                      <Text variant="bodyLg" className="font-semibold">
                        {d.name}
                      </Text>
                      <Text variant="bodySm" tone="muted">
                        {d.wordCount} words
                      </Text>
                    </View>
                    <Button
                      title="Quiz"
                      variant="secondary"
                      onPress={() => onStart(d.id)}
                      disabled={d.wordCount === 0}
                    />
                  </View>
                </Card>
              ))}
            </View>
          </>
        )}
      </View>
    </Screen>
  );
}
