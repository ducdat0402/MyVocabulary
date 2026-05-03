import { Pressable, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { cssInterop } from 'nativewind';

import { useTheme } from '../theme/useTheme';
import type { DeckWithCount } from '@/data/repositories';
import { Text } from './Text';

cssInterop(Pressable, { className: 'style' });

type Props = {
  deck: DeckWithCount;
  onPress?: () => void;
  onLongPress?: () => void;
};

export function DeckListItem({ deck, onPress, onLongPress }: Props) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      className="flex-row items-center gap-3 rounded-md border border-border/40 bg-bg-elevated p-4 active:opacity-80"
    >
      <View
        className="h-12 w-12 items-center justify-center rounded-md"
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
          words
        </Text>
      </View>
      <Ionicons name="chevron-forward" size={18} color={colors.fgSubtle} />
    </Pressable>
  );
}
