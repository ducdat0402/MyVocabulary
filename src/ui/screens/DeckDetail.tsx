import { useState } from 'react';
import { ActivityIndicator, Alert, FlatList, View } from 'react-native';
import { useRouter } from 'expo-router';

import {
  Screen,
  Text,
  Input,
  Button,
  IconButton,
  EmptyState,
  Card,
} from '@/ui/components';
import { useDeckQuery, useDeleteDeckMutation } from '@/data/queries/deckQueries';
import { useWordsByDeckQuery } from '@/data/queries/wordQueries';
import type { Word } from '@/data/db/schema';

type DeckDetailProps = {
  deckId: string;
};

export function DeckDetail({ deckId }: DeckDetailProps) {
  const router = useRouter();
  const deck = useDeckQuery(deckId);
  const [search, setSearch] = useState('');
  const words = useWordsByDeckQuery(deckId, search);
  const deleteDeck = useDeleteDeckMutation();

  const onAddWord = () => router.push({ pathname: '/word/[id]', params: { id: 'new', deckId } });
  const onOpenWord = (word: Word) =>
    router.push({ pathname: '/word/[id]', params: { id: word.id } });

  const onDeleteDeck = () => {
    Alert.alert('Delete deck?', 'All words inside will be moved to trash.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await deleteDeck.mutateAsync(deckId);
          router.back();
        },
      },
    ]);
  };

  if (deck.isLoading) {
    return (
      <Screen>
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator />
        </View>
      </Screen>
    );
  }

  if (!deck.data) {
    return (
      <Screen>
        <EmptyState title="Deck not found" description="It may have been deleted." />
      </Screen>
    );
  }

  return (
    <Screen padded={false}>
      <View className="flex-row items-center justify-between px-5 pb-2 pt-4">
        <IconButton icon="chevron-back" label="Back" onPress={() => router.back()} />
        <View className="flex-row gap-1">
          <IconButton
            icon="create-outline"
            label="Edit deck"
            onPress={() => router.push({ pathname: '/deck/[id]', params: { id: deckId, edit: '1' } })}
          />
          <IconButton icon="trash-outline" label="Delete deck" tone="danger" onPress={onDeleteDeck} />
        </View>
      </View>

      <View className="px-5 pb-3">
        <View className="flex-row items-center gap-3">
          <View className="h-3 w-3 rounded-pill" style={{ backgroundColor: deck.data.color }} />
          <Text variant="h1" className="flex-1">
            {deck.data.name}
          </Text>
        </View>
        {deck.data.description ? (
          <Text tone="muted" className="mt-1">
            {deck.data.description}
          </Text>
        ) : null}
      </View>

      <View className="px-5 pb-3">
        <Input
          placeholder="Search words..."
          value={search}
          onChangeText={setSearch}
          autoCorrect={false}
          autoCapitalize="none"
        />
      </View>

      {words.isLoading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator />
        </View>
      ) : (words.data?.length ?? 0) === 0 ? (
        <View className="flex-1 justify-center">
          <EmptyState
            icon="document-text-outline"
            title={search ? 'No matches' : 'No words yet'}
            description={
              search
                ? 'Try a different search.'
                : 'Add your first word. The encoding flow ensures it sticks.'
            }
            action={!search ? <Button title="Add word" onPress={onAddWord} /> : undefined}
          />
        </View>
      ) : (
        <FlatList
          data={words.data ?? []}
          keyExtractor={(w) => w.id}
          renderItem={({ item }) => <WordRow word={item} onPress={() => onOpenWord(item)} />}
          contentContainerStyle={{ padding: 20, gap: 8, paddingBottom: 96 }}
        />
      )}

      <View className="absolute bottom-6 right-6">
        <Button title="+ Add word" size="lg" onPress={onAddWord} />
      </View>
    </Screen>
  );
}

function WordRow({ word, onPress }: { word: Word; onPress: () => void }) {
  return (
    <Card variant="elevated" className="p-3">
      <View
        accessibilityRole="button"
        accessible
        onTouchEnd={onPress}
        className="flex-row items-center justify-between"
      >
        <View className="flex-1 pr-3">
          <View className="flex-row items-baseline gap-2">
            <Text variant="bodyLg" className="font-semibold">
              {word.term}
            </Text>
            {word.ipa ? (
              <Text variant="bodySm" tone="subtle">
                /{word.ipa}/
              </Text>
            ) : null}
          </View>
          {word.definitionVi || word.definitionEn ? (
            <Text variant="bodySm" tone="muted" numberOfLines={1}>
              {word.definitionVi ?? word.definitionEn}
            </Text>
          ) : null}
        </View>
        {word.partOfSpeech ? (
          <Text variant="caption" tone="subtle">
            {word.partOfSpeech}
          </Text>
        ) : null}
      </View>
    </Card>
  );
}
