import { View } from 'react-native';
import { cssInterop } from 'nativewind';

import type { EncodingScore } from '@/domain/cognitive/encoding';
import { Text } from './Text';

cssInterop(View, { className: 'style' });

const LEVEL_COPY: Record<EncodingScore['level'], { label: string; tone: string; bar: string }> = {
  thin: { label: 'Thin encoding', tone: 'text-warning', bar: 'bg-warning' },
  budding: { label: 'Budding', tone: 'text-warning', bar: 'bg-warning' },
  rich: { label: 'Rich', tone: 'text-success', bar: 'bg-success' },
  deep: { label: 'Deep', tone: 'text-success', bar: 'bg-success' },
};

export function EncodingMeter({ score }: { score: EncodingScore }) {
  const pct = Math.round((score.score / score.total) * 100);
  const copy = LEVEL_COPY[score.level];
  return (
    <View className="gap-2">
      <View className="flex-row items-center justify-between">
        <Text variant="bodySm" tone="muted">
          Encoding strength
        </Text>
        <Text variant="bodySm" className={`font-semibold ${copy.tone}`}>
          {copy.label} - {score.score}/{score.total}
        </Text>
      </View>
      <View className="h-2 overflow-hidden rounded-pill bg-bg-subtle">
        <View className={`h-2 rounded-pill ${copy.bar}`} style={{ width: `${pct}%` }} />
      </View>
      {score.missing.length ? (
        <Text variant="bodySm" tone="subtle">
          Add: {score.missing.slice(0, 3).join(', ')}
          {score.missing.length > 3 ? '...' : ''}
        </Text>
      ) : null}
    </View>
  );
}
