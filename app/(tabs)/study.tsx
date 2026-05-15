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
          <Text variant="h1">Ôn tập</Text>
          <Text tone="muted">Gợi nhớ chủ động xen kẽ - trộn 7 dạng câu hỏi để não luôn hoạt động.</Text>
        </View>

        {totalWords === 0 ? (
          <EmptyState
            icon="leaf-outline"
            title="Hãy thêm từ trước"
            description="Bộ máy Quiz cần vài từ để bắt đầu. Càng mã hóa sâu, càng mở được nhiều chế độ."
            action={<Button title="Mở Bộ từ" onPress={() => router.push('/(tabs)/decks')} />}
          />
        ) : (
          <>
            <Card>
              <Text variant="h3">Ôn tập trộn</Text>
              <Text tone="muted" className="mt-1">
                Lấy từ tất cả bộ từ. Dạng câu hỏi được xen kẽ: gõ, nghe, hình ảnh, điền khuyết, Feynman.
              </Text>
              <Button title="Bắt đầu quiz trộn" className="mt-4" onPress={() => onStart()} />
            </Card>
            <Card>
              <Text variant="h3">Chế độ Truyện</Text>
              <Text tone="muted" className="mt-1">
                Đầu vào dễ hiểu - đọc các từ đến hạn bên trong truyện ngắn do AI tạo.
              </Text>
              <Button
                title="Mở Chế độ Truyện"
                variant="secondary"
                className="mt-4"
                onPress={() => router.push('/study/story')}
              />
            </Card>
            <View className="gap-2">
              <Text variant="caption" tone="muted" className="px-1">
                Hoặc tập trung vào một bộ từ
              </Text>
              {(decks.data ?? []).map((d) => (
                <Card key={d.id} variant="outline">
                  <View className="flex-row items-center justify-between">
                    <View className="flex-1 pr-3">
                      <Text variant="bodyLg" className="font-semibold">
                        {d.name}
                      </Text>
                      <Text variant="bodySm" tone="muted">
                        {d.wordCount} từ
                      </Text>
                    </View>
                    <Button
                      title="Làm quiz"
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
