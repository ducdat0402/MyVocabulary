import { useColorScheme } from 'react-native';
import { palette, type ColorScheme } from './tokens';

export function useTheme() {
  const scheme = (useColorScheme() ?? 'light') as ColorScheme;
  return {
    scheme,
    colors: palette[scheme],
    isDark: scheme === 'dark',
  };
}
