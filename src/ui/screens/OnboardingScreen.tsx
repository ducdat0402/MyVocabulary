import { useState } from 'react';
import { View, useWindowDimensions, Pressable } from 'react-native';
import * as Haptics from 'expo-haptics';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';

import { Screen, Text, Button, Mascot } from '@/ui/components';
import { useOnboardingStore } from '@/state/onboardingStore';

type Slide = {
  emoji: string;
  caption: string;
  title: string;
  body: string;
};

const SLIDES: Slide[] = [
  {
    emoji: '🧠',
    caption: 'Bước 1 - Mã hóa',
    title: 'Từ sẽ bám chắc khi não có nhiều điểm neo.',
    body: 'Mỗi từ mới trong MV gắn với hình ảnh, câu chuyện cá nhân, giọng nói của bạn, mẹo ghi nhớ và ngữ cảnh từ điển - kết hợp đa giác quan trong một lần học.',
  },
  {
    emoji: '🎯',
    caption: 'Bước 2 - Gợi nhớ',
    title: 'Gợi nhớ chủ động, không học thụ động.',
    body: 'Bảy dạng quiz xen kẽ (gõ, nghe, hình ảnh, điền khuyết, Feynman, nói) buộc bạn kéo từ ra khỏi trí nhớ. Phần Feynman được AI chấm điểm.',
  },
  {
    emoji: '⏳',
    caption: 'Bước 3 - Giãn cách & Củng cố',
    title: 'SM-2 + đầu vào dễ hiểu.',
    body: 'Từ sẽ quay lại đúng lúc bạn sắp quên. Các từ khó sẽ xuất hiện trong truyện do AI tạo theo trình độ của bạn, kèm biểu đồ ghi nhớ và streak.',
  },
];

export function OnboardingScreen({ onDone }: { onDone: () => void }) {
  const [index, setIndex] = useState(0);
  const { width } = useWindowDimensions();
  const markSeen = useOnboardingStore((s) => s.markSeen);
  const slide = SLIDES[index];
  if (!slide) return null;

  function handleNext() {
    Haptics.selectionAsync().catch(() => {});
    if (index < SLIDES.length - 1) {
      setIndex(index + 1);
      return;
    }
    markSeen();
    onDone();
  }

  function handleSkip() {
    Haptics.selectionAsync().catch(() => {});
    markSeen();
    onDone();
  }

  const isLast = index === SLIDES.length - 1;

  return (
    <Screen edges={['top', 'bottom']} padded={false}>
      <View className="flex-1 px-6 pt-6 pb-8 justify-between">
        <Animated.View entering={FadeInDown.duration(400)}>
          <View className="flex-row items-center justify-between">
            <Text variant="caption" tone="primary">
              MV
            </Text>
            {!isLast ? (
              <Pressable
                onPress={handleSkip}
                accessibilityRole="button"
                accessibilityLabel="Bỏ qua hướng dẫn"
                hitSlop={12}
              >
                <Text tone="muted">Bỏ qua</Text>
              </Pressable>
            ) : (
              <View />
            )}
          </View>
        </Animated.View>

        <Animated.View
          key={index}
          entering={FadeIn.duration(340)}
          className="items-center gap-4"
          style={{ minHeight: width * 0.6 }}
        >
          <View className="flex-row items-end justify-center gap-1">
            <Mascot size={108} bob />
            <View className="mb-3 rounded-2xl bg-bg-subtle px-3 py-2">
              <Text className="text-3xl">{slide.emoji}</Text>
            </View>
          </View>
          <Text variant="caption" tone="muted">
            {slide.caption}
          </Text>
          <Text variant="h1" className="text-center">
            {slide.title}
          </Text>
          <Text tone="muted" className="text-center">
            {slide.body}
          </Text>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(120).duration(420)} className="gap-4">
          <View className="flex-row items-center justify-center gap-2">
            {SLIDES.map((_, i) => (
              <View
                key={i}
                className={`h-2 rounded-full ${i === index ? 'w-6 bg-primary' : 'w-2 bg-border'}`}
              />
            ))}
          </View>
          <Button
            title={isLast ? 'Bắt đầu học' : 'Tiếp theo'}
            size="lg"
            fullWidth
            onPress={handleNext}
            accessibilityLabel={isLast ? 'Hoàn tất hướng dẫn và bắt đầu dùng MV' : 'Sang bước tiếp theo'}
          />
        </Animated.View>
      </View>
    </Screen>
  );
}
