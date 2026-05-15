import { Pressable, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInRight } from 'react-native-reanimated';
import { cssInterop } from 'nativewind';

import { useTheme } from '../theme/useTheme';
import type { DeckWithCount } from '@/data/repositories';
import { Text } from './Text';

cssInterop(Pressable, { className: 'style' });

type Props = {
  deck: DeckWithCount;
  onPress?: () => void;
  onLongPress?: () => void;
  /** Stagger list entrance animation */
  index?: number;
};

export function DeckListItem({ deck, onPress, onLongPress, index = 0 }: Props) {
  const { colors } = useTheme();
  const delay = Math.min(index, 14) * 40;
  return (
    <Animated.View entering={FadeInRight.delay(delay).duration(360)}>
      <Pressable
        onPress={onPress}
        onLongPress={onLongPress}
        className="flex-row items-center gap-3 rounded-xl border border-border/60 bg-bg-elevated p-4 shadow-sm shadow-primary/8 active:opacity-95"
      >
        <View
          className="h-12 w-12 items-center justify-center rounded-lg"
          style={{ backgroundColor: deck.color + '22' }}
        >
          <Ionicons name="albums" size={22} color={deck.color} />
        </View>
        <View className="flex-1">
          <Text variant="bodyLg" className="font-semibold">
            {deck.name}
          </Text>
          <Text variant="bodySm" tone="muted" numberOfLines={1}>
            {deck.description?.trim() ||
              `${deck.langFrom.toUpperCase()} -> ${deck.langTo.toUpperCase()}`}
          </Text>
        </View>
        <View className="items-end">
          <Text variant="bodyLg" className="font-semibold">
            {deck.wordCount}
          </Text>
          <Text variant="bodySm" tone="subtle">
            từ
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={18} color={colors.fgSubtle} />
      </Pressable>
    </Animated.View>
  );
}
