/**
 * Design tokens for MV.
 *
 * Colors are defined as CSS variables in `global.css` and consumed via
 * NativeWind utility classes (`bg-bg`, `text-fg`, ...). Use this file for
 * non-color tokens (spacing, motion, shadow) and as a single source of truth
 * for color names referenced in JS (e.g., StatusBar, Skia charts).
 */

export const radii = {
  xs: 4,
  sm: 6,
  md: 10,
  lg: 14,
  xl: 20,
  pill: 999,
} as const;

export const spacing = {
  '0': 0,
  '1': 4,
  '2': 8,
  '3': 12,
  '4': 16,
  '5': 20,
  '6': 24,
  '8': 32,
  '10': 40,
  '12': 48,
  '16': 64,
} as const;

export const motion = {
  fast: 120,
  base: 200,
  slow: 320,
  spring: { damping: 18, mass: 1, stiffness: 220 },
} as const;

export const elevation = {
  card: {
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  modal: {
    shadowColor: '#000',
    shadowOpacity: 0.16,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
  },
} as const;

/**
 * Hex fallbacks - mirror what global.css declares. Used in places where
 * NativeWind cannot reach (e.g., native StatusBar bg, Skia paint).
 */
export const palette = {
  light: {
    bg: '#FCFCFD',
    bgSubtle: '#F4F6FA',
    bgElevated: '#FFFFFF',
    fg: '#111827',
    fgMuted: '#4B5563',
    fgSubtle: '#9CA3AF',
    border: '#E2E8F0',
    primary: '#4F46E5',
    accent: '#EC4899',
    success: '#10B981',
    warning: '#F59E0B',
    danger: '#EF4444',
  },
  dark: {
    bg: '#090B11',
    bgSubtle: '#111620',
    bgElevated: '#181E2A',
    fg: '#F5F7FA',
    fgMuted: '#9CA3AF',
    fgSubtle: '#6B7280',
    border: '#272F3F',
    primary: '#818CF8',
    accent: '#F472B6',
    success: '#34D399',
    warning: '#FBBF24',
    danger: '#F87171',
  },
} as const;

export type ColorScheme = keyof typeof palette;
