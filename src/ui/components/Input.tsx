import { forwardRef } from 'react';
import { TextInput, View, type TextInputProps } from 'react-native';
import { cssInterop } from 'nativewind';
import { Text } from './Text';
import { useTheme } from '../theme/useTheme';

cssInterop(TextInput, { className: 'style' });
cssInterop(View, { className: 'style' });

type InputProps = TextInputProps & {
  label?: string;
  hint?: string;
  error?: string;
  required?: boolean;
  containerClassName?: string;
  inputClassName?: string;
  multiline?: boolean;
};

export const Input = forwardRef<TextInput, InputProps>(function Input(
  { label, hint, error, required, containerClassName, inputClassName, multiline, ...rest },
  ref,
) {
  const theme = useTheme();
  return (
    <View className={`gap-1 ${containerClassName ?? ''}`}>
      {label ? (
        <Text variant="bodySm" tone="muted">
          {label}
          {required ? <Text tone="danger"> *</Text> : null}
        </Text>
      ) : null}
      <TextInput
        ref={ref}
        placeholderTextColor={theme.colors.fgSubtle}
        multiline={multiline}
        {...rest}
        className={`rounded-md border border-border bg-bg-elevated px-3 py-3 text-base text-fg ${
          multiline ? 'min-h-24' : ''
        } ${error ? 'border-danger' : ''} ${inputClassName ?? ''}`}
        style={multiline ? { textAlignVertical: 'top' } : undefined}
      />
      {error ? (
        <Text variant="bodySm" tone="danger">
          {error}
        </Text>
      ) : hint ? (
        <Text variant="bodySm" tone="subtle">
          {hint}
        </Text>
      ) : null}
    </View>
  );
});
