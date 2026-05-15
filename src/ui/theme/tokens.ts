/**
 * Design tokens for MV — **Material You (Material 3)**, light only.
 *
 * Colors mirror M3 roles (surface, surface-container, primary, on-…).
 * CSS variables in `global.css` must stay in sync for NativeWind (`bg-bg`, …).
 */

export const radii = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 28,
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

/** M3-style elevation: soft, tinted by primary */
export const elevation = {
  card: {
    shadowColor: '#6750A4',
    shadowOpacity: 0.08,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  modal: {
    shadowColor: '#1D192B',
    shadowOpacity: 0.12,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
} as const;

/**
 * Material 3 light palette (baseline-style seed ~ #6750A4).
 * Single scheme — no dark mode.
 */
export const palette = {
  light: {
    bg: '#FEF7FF',
    bgSubtle: '#F3EDF7',
    bgElevated: '#FFFBFE',
    fg: '#1D1B20',
    fgMuted: '#49454F',
    fgSubtle: '#79747E',
    border: '#CAC4D0',
    primary: '#6750A4',
    primarySoft: '#EADDFF',
    accent: '#7D5260',
    success: '#146C2E',
    warning: '#7C5800',
    danger: '#B3261E',
  },
} as const;

export type ColorScheme = keyof typeof palette;
