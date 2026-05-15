import { Pressable, type PressableProps } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { cssInterop } from 'nativewind';

import { useTheme } from '../theme/useTheme';

cssInterop(Pressable, { className: 'style' });

type IconName = React.ComponentProps<typeof Ionicons>['name'];

type IconButtonProps = Omit<PressableProps, 'children'> & {
  icon: IconName;
  size?: number;
  tone?: 'default' | 'muted' | 'primary' | 'danger';
  haptic?: boolean;
  className?: string;
  label: string;
};

export function IconButton({
  icon,
  size = 22,
  tone = 'default',
  haptic = true,
  onPress,
  className,
  disabled,
  label,
  accessibilityLabel,
  accessibilityHint,
  ...rest
}: IconButtonProps) {
  const { colors } = useTheme();
  const colorMap = {
    default: colors.fg,
    muted: colors.fgMuted,
    primary: colors.primary,
    danger: colors.danger,
  };
  return (
    <Pressable
      {...rest}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      hitSlop={8}
      onPress={(e) => {
        if (haptic) Haptics.selectionAsync().catch(() => {});
        onPress?.(e);
      }}
      style={({ pressed }) => (pressed && !disabled ? { transform: [{ scale: 0.92 }], opacity: 0.9 } : undefined)}
      className={`h-10 w-10 items-center justify-center rounded-xl active:bg-bg-subtle ${
        disabled ? 'opacity-40' : ''
      } ${className ?? ''}`}
    >
      <Ionicons name={icon} size={size} color={colorMap[tone]} />
    </Pressable>
  );
}
