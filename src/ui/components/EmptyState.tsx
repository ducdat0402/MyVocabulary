import { View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { useTheme } from '../theme/useTheme';
import { Text } from './Text';

type EmptyStateProps = {
  icon?: React.ComponentProps<typeof Ionicons>['name'];
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
};

export function EmptyState({ icon = 'sparkles-outline', title, description, action, className }: EmptyStateProps) {
  const { colors } = useTheme();
  return (
    <View className={`items-center gap-3 px-6 py-10 ${className ?? ''}`}>
      <View className="h-16 w-16 items-center justify-center rounded-pill bg-bg-subtle">
        <Ionicons name={icon} size={28} color={colors.fgMuted} />
      </View>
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
