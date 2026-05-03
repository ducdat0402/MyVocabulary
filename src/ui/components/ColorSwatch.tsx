import { Pressable, View } from 'react-native';
import { cssInterop } from 'nativewind';

import { DECK_COLORS } from '@/domain/cognitive/deckColors';

cssInterop(Pressable, { className: 'style' });
cssInterop(View, { className: 'style' });

type ColorSwatchProps = {
  value: string;
  onChange: (color: string) => void;
};

export function ColorSwatch({ value, onChange }: ColorSwatchProps) {
  return (
    <View className="flex-row flex-wrap gap-2">
      {DECK_COLORS.map((c) => {
        const selected = c.toLowerCase() === value.toLowerCase();
        return (
          <Pressable
            key={c}
            onPress={() => onChange(c)}
            className={`h-9 w-9 items-center justify-center rounded-pill border-2 ${
              selected ? 'border-fg' : 'border-transparent'
            }`}
          >
            <View className="h-7 w-7 rounded-pill" style={{ backgroundColor: c }} />
          </Pressable>
        );
      })}
    </View>
  );
}
