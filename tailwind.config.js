/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,jsx,ts,tsx}', './src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        bg: {
          DEFAULT: 'rgb(var(--mv-bg) / <alpha-value>)',
          subtle: 'rgb(var(--mv-bg-subtle) / <alpha-value>)',
          elevated: 'rgb(var(--mv-bg-elevated) / <alpha-value>)',
        },
        fg: {
          DEFAULT: 'rgb(var(--mv-fg) / <alpha-value>)',
          muted: 'rgb(var(--mv-fg-muted) / <alpha-value>)',
          subtle: 'rgb(var(--mv-fg-subtle) / <alpha-value>)',
        },
        border: {
          DEFAULT: 'rgb(var(--mv-border) / <alpha-value>)',
        },
        primary: {
          DEFAULT: 'rgb(var(--mv-primary) / <alpha-value>)',
          fg: 'rgb(var(--mv-primary-fg) / <alpha-value>)',
        },
        accent: {
          DEFAULT: 'rgb(var(--mv-accent) / <alpha-value>)',
          fg: 'rgb(var(--mv-accent-fg) / <alpha-value>)',
        },
        success: 'rgb(var(--mv-success) / <alpha-value>)',
        warning: 'rgb(var(--mv-warning) / <alpha-value>)',
        danger: 'rgb(var(--mv-danger) / <alpha-value>)',
      },
      fontFamily: {
        sans: ['Inter', 'System'],
        serif: ['Lora', 'Georgia'],
        mono: ['JetBrainsMono', 'Menlo'],
      },
      borderRadius: {
        xs: '4px',
        sm: '6px',
        md: '10px',
        lg: '14px',
        xl: '20px',
      },
    },
  },
  plugins: [],
};
