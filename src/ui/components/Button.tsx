import { Pressable, type PressableProps, ActivityIndicator, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { cssInterop } from 'nativewind';
import { Text } from './Text';

cssInterop(Pressable, { className: 'style' });
cssInterop(View, { className: 'style' });

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';
type Size = 'sm' | 'md' | 'lg';

const variantClass: Record<Variant, { container: string; text: string }> = {
  primary: { container: 'bg-primary active:opacity-80', text: 'text-primary-fg font-semibold' },
  secondary: { container: 'bg-bg-elevated border border-border active:bg-bg-subtle', text: 'text-fg font-medium' },
  ghost: { container: 'bg-transparent active:bg-bg-subtle', text: 'text-fg font-medium' },
  danger: { container: 'bg-danger active:opacity-80', text: 'text-white font-semibold' },
};

const sizeClass: Record<Size, { container: string; text: string }> = {
  sm: { container: 'px-3 py-2 rounded-sm', text: 'text-sm' },
  md: { container: 'px-4 py-3 rounded-md', text: 'text-base' },
  lg: { container: 'px-5 py-4 rounded-lg', text: 'text-lg' },
};

type ButtonProps = Omit<PressableProps, 'children'> & {
  title: string;
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  haptic?: boolean | 'selection' | 'light' | 'medium' | 'heavy';
  leading?: React.ReactNode;
  trailing?: React.ReactNode;
  fullWidth?: boolean;
  className?: string;
};

function fireHaptic(kind: ButtonProps['haptic']) {
  if (!kind) return;
  if (kind === true || kind === 'selection') {
    Haptics.selectionAsync().catch(() => {});
    return;
  }
  const map: Record<string, Haptics.ImpactFeedbackStyle> = {
    light: Haptics.ImpactFeedbackStyle.Light,
    medium: Haptics.ImpactFeedbackStyle.Medium,
    heavy: Haptics.ImpactFeedbackStyle.Heavy,
  };
  const style = map[kind];
  if (style !== undefined) Haptics.impactAsync(style).catch(() => {});
}

export function Button({
  title,
  variant = 'primary',
  size = 'md',
  loading = false,
  haptic = true,
  leading,
  trailing,
  fullWidth,
  disabled,
  onPress,
  className,
  accessibilityLabel,
  accessibilityHint,
  ...rest
}: ButtonProps) {
  const v = variantClass[variant];
  const s = sizeClass[size];
  const isDisabled = disabled || loading;

  return (
    <Pressable
      {...rest}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      onPress={(e) => {
        fireHaptic(haptic);
        onPress?.(e);
      }}
      style={({ pressed }) => (pressed && !isDisabled ? { transform: [{ scale: 0.98 }], opacity: 0.96 } : undefined)}
      className={`flex-row items-center justify-center gap-2 ${v.container} ${s.container} ${
        fullWidth ? 'w-full' : ''
      } ${isDisabled ? 'opacity-50' : ''} ${className ?? ''}`}
    >
      {loading ? (
        <ActivityIndicator color={variant === 'primary' || variant === 'danger' ? '#fff' : undefined} />
      ) : (
        <>
          {leading}
          <Text className={`${v.text} ${s.text}`}>{title}</Text>
          {trailing}
        </>
      )}
    </Pressable>
  );
}
