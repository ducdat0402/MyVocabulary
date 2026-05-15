import { View } from 'react-native';
import { useRouter } from 'expo-router';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { Screen, Card, Text, Button, Mascot } from '@/ui/components';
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
        <Animated.View entering={FadeInDown.duration(380)}>
          <View className="flex-row items-start gap-3">
            <View className="min-w-0 flex-1">
              <Text variant="caption" tone="muted">
                Chào mừng đến với
              </Text>
              <Text variant="display">My Vocabulary</Text>
              <Text tone="muted" className="mt-1">
                Học nhanh hơn bằng cách mã hóa từ vựng theo đúng cơ chế ghi nhớ của não bộ.
              </Text>
            </View>
            <View className="pt-1">
              <Mascot size={80} bob />
            </View>
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(60).duration(360)}>
          <View className="flex-row gap-3">
          <Card className="flex-1">
            <Text variant="caption" tone="muted">
              Bộ từ
            </Text>
            <Text variant="display" className="mt-1">
              {totalDecks}
            </Text>
          </Card>
          <Card className="flex-1">
            <Text variant="caption" tone="muted">
              Từ vựng
            </Text>
            <Text variant="display" className="mt-1">
              {totalWords}
            </Text>
          </Card>
          <Card className="flex-1">
            <Text variant="caption" tone="muted">
              Đến hạn
            </Text>
            <Text variant="display" className="mt-1">
              {dueCount}
            </Text>
          </Card>
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(100).duration(360)}>
          <Card>
            <Text variant="h3">
              {dueCount > 0 ? `${dueCount} từ đang đến hạn` : 'Chưa có lịch ôn'}
            </Text>
            <Text tone="muted" className="mt-1">
              {dueCount > 0
                ? 'SM-2 sẽ ưu tiên những từ bạn dễ quên nhất.'
                : totalWords > 0
                  ? 'Bạn đang theo kịp tiến độ. Có thể ôn nhanh bằng bộ câu hỏi trộn bên dưới.'
                  : 'Hãy tạo bộ từ và thêm từ đầu tiên để bắt đầu.'}
            </Text>
            <View className="mt-4 flex-row gap-2">
              {totalWords > 0 ? (
                <Button title="Bắt đầu ôn" variant="primary" onPress={() => router.push('/study/quiz')} />
              ) : null}
              <Button
                title="Mở Bộ từ"
                variant={totalWords > 0 ? 'secondary' : 'primary'}
                onPress={() => router.push('/(tabs)/decks')}
              />
            </View>
          </Card>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(140).duration(360)}>
          <Card variant="subtle">
            <Text variant="caption" tone="muted">
              Vì sao MV khác biệt
            </Text>
            <Text variant="h3" className="mt-1">
              Mô hình học phân tầng nhận thức
            </Text>
            <Text tone="muted" className="mt-2">
              Mỗi từ sẽ đi qua các lớp: mã hóa (hình ảnh, liên tưởng, mnemonic), gợi nhớ chủ động,
              lặp lại ngắt quãng và củng cố - đúng theo khoa học ghi nhớ.
            </Text>
          </Card>
        </Animated.View>

        {totalWords > 0 ? (
          <Animated.View entering={FadeInDown.delay(180).duration(360)}>
            <Card>
              <Text variant="caption" tone="muted">
                Đầu vào dễ hiểu
              </Text>
              <Text variant="h3" className="mt-1">
                Đọc truyện có chứa từ đến hạn
              </Text>
              <Text tone="muted" className="mt-2">
                AI lồng các từ bạn sắp quên vào truyện ngắn đúng trình độ để bạn gặp lại chúng
                trong ngữ cảnh.
              </Text>
              <Button
                title="Mở Chế độ Truyện"
                variant="secondary"
                className="mt-4"
                onPress={() => router.push('/study/story')}
              />
            </Card>
          </Animated.View>
        ) : null}
      </View>
    </Screen>
  );
}
