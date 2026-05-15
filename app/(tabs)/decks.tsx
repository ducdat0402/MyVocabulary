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
          <Text variant="h1">Bộ từ</Text>
          <Text tone="muted">Nhóm từ theo chủ đề, cấp độ hoặc ngữ cảnh riêng của bạn.</Text>
        </View>
        <IconButton icon="add" label="Tạo bộ từ mới" tone="primary" onPress={onCreate} />
      </View>

      {decks.isLoading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator />
        </View>
      ) : decks.data && decks.data.length === 0 ? (
        <View className="flex-1 justify-center">
          <EmptyState
            icon="albums-outline"
            title="Chưa có bộ từ nào"
            description="Bộ từ giúp bạn sắp xếp từ vựng theo chủ đề. Hãy tạo bộ đầu tiên để bắt đầu."
            action={<Button title="Tạo bộ từ đầu tiên" onPress={onCreate} />}
          />
        </View>
      ) : (
        <FlatList
          data={decks.data ?? []}
          keyExtractor={(d) => d.id}
          renderItem={({ item, index }) => (
            <DeckListItem deck={item} index={index} onPress={() => onOpen(item.id)} />
          )}
          contentContainerStyle={{ padding: 20, gap: 12 }}
          refreshControl={
            <RefreshControl refreshing={decks.isFetching} onRefresh={() => decks.refetch()} />
          }
        />
      )}
    </Screen>
  );
}
