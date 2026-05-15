import { palette } from './tokens';

/**
 * MV uses **Material You (M3) light** only — ignores system dark mode.
 */
export function useTheme() {
  return {
    scheme: 'light' as const,
    colors: palette.light,
    isDark: false,
  };
}
