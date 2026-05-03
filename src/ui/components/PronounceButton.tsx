import { useCallback, useState } from 'react';
import { Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { cssInterop } from 'nativewind';

import { useTheme } from '../theme/useTheme';
import { speak } from '@/services/tts/speak';

cssInterop(Pressable, { className: 'style' });

type Props = {
  text: string;
  size?: number;
  className?: string;
};

export function PronounceButton({ text, size = 22, className }: Props) {
  const { colors } = useTheme();
  const [busy, setBusy] = useState(false);

  const onPress = useCallback(async () => {
    if (!text || busy) return;
    setBusy(true);
    Haptics.selectionAsync().catch(() => {});
    try {
      await speak(text);
    } finally {
      setBusy(false);
    }
  }, [text, busy]);

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Pronounce ${text}`}
      accessibilityState={{ busy }}
      hitSlop={8}
      className={`h-10 w-10 items-center justify-center rounded-pill bg-bg-subtle active:opacity-70 ${className ?? ''}`}
    >
      <Ionicons
        name={busy ? 'volume-high' : 'volume-medium-outline'}
        size={size}
        color={colors.primary}
      />
    </Pressable>
  );
}
