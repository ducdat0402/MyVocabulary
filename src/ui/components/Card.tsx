import { View, type ViewProps } from 'react-native';
import { cssInterop } from 'nativewind';

cssInterop(View, { className: 'style' });

type CardProps = ViewProps & {
  className?: string;
  variant?: 'elevated' | 'outline' | 'subtle';
};

const variants = {
  elevated:
    'bg-bg-elevated border border-primary/15 shadow-sm shadow-primary/8',
  outline: 'bg-transparent border border-border',
  subtle: 'bg-bg-subtle/90 border border-transparent',
} as const;

export function Card({ className, variant = 'elevated', ...rest }: CardProps) {
  return <View {...rest} className={`rounded-xl p-4 ${variants[variant]} ${className ?? ''}`} />;
}
