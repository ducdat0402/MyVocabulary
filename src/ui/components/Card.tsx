import { View, type ViewProps } from 'react-native';
import { cssInterop } from 'nativewind';

cssInterop(View, { className: 'style' });

type CardProps = ViewProps & {
  className?: string;
  variant?: 'elevated' | 'outline' | 'subtle';
};

const variants = {
  elevated: 'bg-bg-elevated border border-border/40 shadow-sm',
  outline: 'bg-transparent border border-border',
  subtle: 'bg-bg-subtle',
} as const;

export function Card({ className, variant = 'elevated', ...rest }: CardProps) {
  return <View {...rest} className={`rounded-lg p-4 ${variants[variant]} ${className ?? ''}`} />;
}
