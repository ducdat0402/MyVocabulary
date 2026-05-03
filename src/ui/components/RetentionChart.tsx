import { useState } from 'react';
import { View } from 'react-native';
import {
  Canvas,
  Path,
  RoundedRect,
  Skia,
} from '@shopify/react-native-skia';
import { cssInterop } from 'nativewind';

import { useTheme } from '../theme/useTheme';
import type { DailyBucket } from '@/domain/stats/calculate';
import { Text } from './Text';

cssInterop(View, { className: 'style' });

type Props = {
  data: DailyBucket[];
  height?: number;
};

/**
 * Skia-based retention chart. Bars = reviews per day, line = retention pct.
 * Two series share the canvas to keep frame budget low.
 */
export function RetentionChart({ data, height = 160 }: Props) {
  const { colors } = useTheme();

  const max = Math.max(1, ...data.map((d) => d.reviewed));
  const padX = 12;

  return (
    <View>
      <View className="flex-row items-center justify-between">
        <Text variant="caption" tone="muted">
          Last {data.length} days
        </Text>
        <Text variant="bodySm" tone="muted">
          Bars = reviews | Line = retention
        </Text>
      </View>

      <CanvasWithMeasure height={height}>
        {(width) => {
          const innerW = width - padX * 2;
          const barWidth = Math.max(2, innerW / data.length - 4);
          const path = Skia.Path.Make();
          let started = false;
          data.forEach((d, i) => {
            const x = padX + (i + 0.5) * (innerW / data.length);
            const y = height - 16 - d.retentionPct * (height - 32);
            if (!started) {
              path.moveTo(x, y);
              started = true;
            } else {
              path.lineTo(x, y);
            }
          });

          return (
            <>
              {data.map((d, i) => {
                const h = (d.reviewed / max) * (height - 32);
                const x = padX + i * (innerW / data.length) + 2;
                const y = height - 16 - h;
                return (
                  <RoundedRect
                    key={d.day}
                    x={x}
                    y={y}
                    width={barWidth}
                    height={Math.max(2, h)}
                    r={3}
                    color={colors.primary + '55'}
                  />
                );
              })}
              <Path
                path={path}
                style="stroke"
                strokeWidth={2}
                color={colors.success}
                strokeCap="round"
                strokeJoin="round"
              />
            </>
          );
        }}
      </CanvasWithMeasure>
    </View>
  );
}

function CanvasWithMeasure({
  height,
  children,
}: {
  height: number;
  children: (width: number) => React.ReactNode;
}) {
  const [width, setWidth] = useState(0);
  return (
    <View
      style={{ height, marginTop: 8 }}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
    >
      {width > 0 ? <Canvas style={{ flex: 1 }}>{children(width)}</Canvas> : null}
    </View>
  );
}
