import { Text as RNText, type TextProps } from 'react-native';
import { cssInterop } from 'nativewind';

cssInterop(RNText, { className: 'style' });

type Variant =
  | 'display'
  | 'h1'
  | 'h2'
  | 'h3'
  | 'body'
  | 'bodyLg'
  | 'bodySm'
  | 'caption'
  | 'mono';

type Tone = 'default' | 'muted' | 'subtle' | 'primary' | 'success' | 'warning' | 'danger';

const variantClass: Record<Variant, string> = {
  display: 'text-4xl font-extrabold tracking-tight',
  h1: 'text-3xl font-bold tracking-tight',
  h2: 'text-2xl font-bold',
  h3: 'text-xl font-semibold',
  body: 'text-base',
  bodyLg: 'text-lg',
  bodySm: 'text-sm',
  caption: 'text-xs uppercase tracking-wider',
  mono: 'text-base font-mono',
};

const toneClass: Record<Tone, string> = {
  default: 'text-fg',
  muted: 'text-fg-muted',
  subtle: 'text-fg-subtle',
  primary: 'text-primary',
  success: 'text-success',
  warning: 'text-warning',
  danger: 'text-danger',
};

export type MVTextProps = TextProps & {
  variant?: Variant;
  tone?: Tone;
  className?: string;
};

export function Text({
  variant = 'body',
  tone = 'default',
  className,
  ...rest
}: MVTextProps) {
  const merged = `${variantClass[variant]} ${toneClass[tone]} ${className ?? ''}`.trim();
  return <RNText {...rest} className={merged} />;
}
