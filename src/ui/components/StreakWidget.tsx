import { View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { cssInterop } from 'nativewind';

import { useTheme } from '../theme/useTheme';
import { Text } from './Text';

cssInterop(View, { className: 'style' });

type Props = {
  current: number;
  longest: number;
};

export function StreakWidget({ current, longest }: Props) {
  const { colors } = useTheme();
  return (
    <View className="flex-row items-center gap-3">
      <View
        className="h-14 w-14 items-center justify-center rounded-pill"
        style={{ backgroundColor: colors.warning + '22' }}
      >
        <Ionicons name="flame" size={28} color={colors.warning} />
      </View>
      <View className="flex-1">
        <Text variant="caption" tone="muted">
          Streak
        </Text>
        <Text variant="display" className="leading-tight">
          {current} day{current === 1 ? '' : 's'}
        </Text>
      </View>
      <View className="items-end">
        <Text variant="caption" tone="muted">
          Best
        </Text>
        <Text variant="bodyLg" className="font-semibold">
          {longest}
        </Text>
      </View>
    </View>
  );
}
