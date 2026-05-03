import { useCallback } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, View } from 'react-native';
import { useRouter } from 'expo-router';

import {
  Screen,
  Text,
  Button,
  EmptyState,
  IconButton,
  DeckListItem,
} from '@/ui/components';
import { useDecksQuery } from '@/data/queries/deckQueries';

export default function DecksScreen() {
  const router = useRouter();
  const decks = useDecksQuery();

  const onCreate = useCallback(() => router.push('/deck/new'), [router]);
  const onOpen = useCallback((id: string) => router.push(`/deck/${id}`), [router]);

  return (
    <Screen padded={false}>
      <View className="flex-row items-center justify-between px-5 pb-2 pt-4">
        <View>
          <Text variant="h1">Decks</Text>
          <Text tone="muted">Group words by topic, level, or feeling.</Text>
        </View>
        <IconButton icon="add" label="New deck" tone="primary" onPress={onCreate} />
      </View>

      {decks.isLoading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator />
        </View>
      ) : decks.data && decks.data.length === 0 ? (
        <View className="flex-1 justify-center">
          <EmptyState
            icon="albums-outline"
            title="No decks yet"
            description="Decks let you organize words by topic. Create your first one to start adding vocabulary."
            action={<Button title="Create your first deck" onPress={onCreate} />}
          />
        </View>
      ) : (
        <FlatList
          data={decks.data ?? []}
          keyExtractor={(d) => d.id}
          renderItem={({ item }) => <DeckListItem deck={item} onPress={() => onOpen(item.id)} />}
          contentContainerStyle={{ padding: 20, gap: 12 }}
          refreshControl={
            <RefreshControl refreshing={decks.isFetching} onRefresh={() => decks.refetch()} />
          }
        />
      )}
    </Screen>
  );
}
