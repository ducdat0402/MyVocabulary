import { useState } from 'react';
import { Alert, View } from 'react-native';
import { useRouter } from 'expo-router';

import { Screen, Text, Button, IconButton, Card, EmptyState, PronounceButton } from '@/ui/components';
import { ai, type StoryResponse } from '@/services/ai/gemini';
import { listDueWords } from '@/domain/srs/scheduler';
import { reviewLogRepository } from '@/data/repositories';

const LEVELS = ['a1', 'a2', 'b1', 'b2'] as const;
type Level = (typeof LEVELS)[number];

export function StoryScreen({ deckId }: { deckId: string | null }) {
  const router = useRouter();
  const [level, setLevel] = useState<Level>('b1');
  const [story, setStory] = useState<StoryResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [usedWords, setUsedWords] = useState<string[]>([]);

  const onGenerate = async () => {
    setLoading(true);
    setStory(null);
    try {
      const due = listDueWords(deckId, 8);
      const pool =
        due.length >= 3 ? due : await reviewLogRepository.pickStudyPool(deckId ?? undefined, 8);
      if (pool.length === 0) {
        Alert.alert('Cần thêm từ', 'Hãy thêm vài từ trước - hệ thống sẽ lồng chúng vào truyện.');
        return;
      }
      const words = pool.slice(0, 6).map((w) => w.term);
      setUsedWords(words);
      const res = await ai.generateStory({ words, level });
      setStory(res);
    } catch (e) {
      Alert.alert('Tạo truyện thất bại', e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen scroll>
      <View className="flex-row items-center justify-between pb-2">
        <IconButton icon="close" label="Đóng" onPress={() => router.back()} />
        <Text variant="h3">Chế độ Truyện</Text>
        <View className="w-10" />
      </View>

      <Card variant="subtle">
        <Text variant="caption" tone="muted">
          Đầu vào dễ hiểu (Krashen i+1)
        </Text>
        <Text variant="h3" className="mt-1">
          Đọc một truyện ngắn
        </Text>
        <Text tone="muted" className="mt-1">
          AI lồng các từ đến hạn vào một đoạn truyện cao hơn trình độ hiện tại một chút. Đọc
          từ trong ngữ cảnh giúp ghi nhớ bền vững hơn.
        </Text>
        <View className="mt-4 flex-row gap-2">
          {LEVELS.map((l) => (
            <Button
              key={l}
              title={l.toUpperCase()}
              variant={level === l ? 'primary' : 'secondary'}
              size="sm"
              onPress={() => setLevel(l)}
            />
          ))}
        </View>
        <Button
          title={story ? 'Tạo truyện khác' : 'Tạo truyện'}
          onPress={onGenerate}
          loading={loading}
          fullWidth
          className="mt-4"
          size="lg"
        />
      </Card>

      {story ? (
        <View className="mt-4 gap-4">
          <Card>
            <View className="flex-row items-center gap-2">
              <Text variant="h2" className="flex-1">
                {story.title}
              </Text>
              <PronounceButton text={story.body} />
            </View>
            <Text className="mt-3 leading-7">{story.body}</Text>
          </Card>

          {story.glossary?.length ? (
            <Card variant="outline">
              <Text variant="caption" tone="muted">
                Chú giải
              </Text>
              <View className="mt-2 gap-2">
                {story.glossary.map((g) => (
                  <View key={g.term}>
                    <Text className="font-semibold">{g.term}</Text>
                    <Text variant="bodySm" tone="muted">
                      {g.definition}
                    </Text>
                  </View>
                ))}
              </View>
            </Card>
          ) : null}

          <Card variant="subtle">
            <Text variant="caption" tone="muted">
              Từ đã dùng
            </Text>
            <Text className="mt-1">{usedWords.join(', ')}</Text>
          </Card>
        </View>
      ) : !loading ? (
        <EmptyState
          icon="book-outline"
          title="Nhấn Tạo truyện để bắt đầu"
          description="MV sẽ chọn các từ đến hạn nhất để tạo truyện xoay quanh chúng."
          className="mt-4"
        />
      ) : null}
    </Screen>
  );
}
