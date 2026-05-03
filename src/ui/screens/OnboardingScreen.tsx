import { useState } from 'react';
import { View, useWindowDimensions, Pressable } from 'react-native';
import * as Haptics from 'expo-haptics';

import { Screen, Text, Button } from '@/ui/components';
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
    caption: 'Step 1 - Encode',
    title: 'Words are sticky when your brain has 5 hooks.',
    body: 'Every new word in MV captures an image, a personal sentence, your own voice, a mnemonic and dictionary context - dual coding, elaborative & production effects in one form.',
  },
  {
    emoji: '🎯',
    caption: 'Step 2 - Recall',
    title: 'Active recall, not passive flipping.',
    body: 'Seven interleaved quiz modes (typing, listening, image, cloze, Feynman, speak) drag the word out of your memory. Feynman explanations are graded by Gemini.',
  },
  {
    emoji: '⏳',
    caption: 'Step 3 - Space & Reinforce',
    title: 'SM-2 spacing + comprehensible input.',
    body: 'Reviews come back exactly when you would forget. Stuck words appear inside Gemini-generated stories at your level, with retention charts and streaks to keep you honest.',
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
        <View className="flex-row items-center justify-between">
          <Text variant="caption" tone="primary">
            MV
          </Text>
          {!isLast ? (
            <Pressable
              onPress={handleSkip}
              accessibilityRole="button"
              accessibilityLabel="Skip onboarding"
              hitSlop={12}
            >
              <Text tone="muted">Skip</Text>
            </Pressable>
          ) : (
            <View />
          )}
        </View>

        <View className="items-center gap-4" style={{ minHeight: width * 0.6 }}>
          <View className="h-28 w-28 items-center justify-center rounded-full bg-bg-subtle">
            <Text className="text-6xl">{slide.emoji}</Text>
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
        </View>

        <View className="gap-4">
          <View className="flex-row items-center justify-center gap-2">
            {SLIDES.map((_, i) => (
              <View
                key={i}
                className={`h-2 rounded-full ${
                  i === index ? 'w-6 bg-primary' : 'w-2 bg-border'
                }`}
              />
            ))}
          </View>
          <Button
            title={isLast ? 'Start learning' : 'Next'}
            size="lg"
            fullWidth
            onPress={handleNext}
            accessibilityLabel={isLast ? 'Finish onboarding and start using MV' : 'Go to next step'}
          />
        </View>
      </View>
    </Screen>
  );
}
