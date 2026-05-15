import { View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeIn } from 'react-native-reanimated';

import { useTheme } from '../theme/useTheme';
import { Text } from './Text';
import { Mascot } from './Mascot';

type EmptyStateProps = {
  icon?: React.ComponentProps<typeof Ionicons>['name'];
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
  /** Hiển thị linh vật MV (Lex); tắt cho màn lỗi / không tìm thấy. */
  showMascot?: boolean;
};

export function EmptyState({
  icon = 'sparkles-outline',
  title,
  description,
  action,
  className,
  showMascot = true,
}: EmptyStateProps) {
  const { colors } = useTheme();
  return (
    <View className={`items-center gap-3 px-6 py-10 ${className ?? ''}`}>
      {showMascot ? (
        <Animated.View entering={FadeIn.duration(380)}>
          <Mascot size={96} bob />
        </Animated.View>
      ) : (
        <Animated.View entering={FadeIn.duration(320)}>
          <View className="h-16 w-16 items-center justify-center rounded-pill bg-bg-subtle">
            <Ionicons name={icon} size={28} color={colors.fgMuted} />
          </View>
        </Animated.View>
      )}
      <Text variant="h3" className="text-center">
        {title}
      </Text>
      {description ? (
        <Text tone="muted" className="text-center">
          {description}
        </Text>
      ) : null}
      {action ? <View className="mt-2">{action}</View> : null}
    </View>
  );
}
