import { Pressable, View } from 'react-native';
import { cssInterop } from 'nativewind';

import { Text } from './Text';

cssInterop(Pressable, { className: 'style' });
cssInterop(View, { className: 'style' });

type ChipProps = {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  tone?: 'default' | 'subtle';
};

export function Chip({ label, selected, onPress, tone = 'default' }: ChipProps) {
  const cls = selected
    ? 'bg-primary'
    : tone === 'subtle'
      ? 'bg-bg-subtle'
      : 'bg-bg-elevated border border-border';
  const txt = selected ? 'text-primary-fg' : 'text-fg';
  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        className={`px-3 py-1.5 rounded-pill active:opacity-80 ${cls}`}
      >
        <Text variant="bodySm" className={`${txt} font-medium`}>
          {label}
        </Text>
      </Pressable>
    );
  }
  return (
    <View className={`px-3 py-1.5 rounded-pill ${cls}`}>
      <Text variant="bodySm" className={`${txt} font-medium`}>
        {label}
      </Text>
    </View>
  );
}
