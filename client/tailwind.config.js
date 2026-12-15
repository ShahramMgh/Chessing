/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        // Vazirmatn is a polished open Persian/Farsi UI font (loaded in index.html).
        sans: ['Vazirmatn', 'system-ui', 'sans-serif'],
      },
      colors: {
        // Theme-driven colours: values come from CSS variables set by lib/themes.js.
        ink: {
          950: 'rgb(var(--ink-950) / <alpha-value>)',
          900: 'rgb(var(--ink-900) / <alpha-value>)',
          800: 'rgb(var(--ink-800) / <alpha-value>)',
          700: 'rgb(var(--ink-700) / <alpha-value>)',
          600: 'rgb(var(--ink-600) / <alpha-value>)',
        },
        board: {
          light: '#e9edcc',
          dark: '#6c9350',
        },
        brand: {
          DEFAULT: 'rgb(var(--accent-500) / <alpha-value>)',
          light: 'rgb(var(--accent-300) / <alpha-value>)',
          glow: 'rgb(var(--accent-400) / <alpha-value>)',
        },
        // Text greys and light overlays follow the theme too, so light themes flip
        // `text-slate-100` to dark text and `bg-white/5` to a dark tint.
        slate: Object.fromEntries(
          [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950].map((s) => [s, `rgb(var(--slate-${s}) / <alpha-value>)`])
        ),
        white: 'rgb(var(--c-white) / <alpha-value>)',
        snow: '#ffffff', // always white (text on solid accent buttons)
        // The accent colour: every `indigo-*` class follows the chosen theme.
        indigo: Object.fromEntries(
          [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950].map((s) => [s, `rgb(var(--accent-${s}) / <alpha-value>)`])
        ),
        coach: {
          DEFAULT: '#7c6cf0',
          soft: '#c7cbff',
        },
      },
      boxShadow: {
        card: '0 10px 30px -12px rgba(2, 6, 23, 0.75)',
        panel: '0 1px 0 0 rgba(255,255,255,0.05) inset, 0 20px 40px -24px rgba(0,0,0,0.7)',
        board: '0 30px 70px -20px rgba(0,0,0,0.7)',
        glow: '0 0 0 1px rgb(var(--accent-400) / 0.4), 0 8px 30px -6px rgb(var(--accent-500) / 0.55)',
        toast: '0 12px 30px -8px rgba(0,0,0,0.6)',
      },
      keyframes: {
        'toast-in': {
          '0%': { opacity: '0', transform: 'translateY(-16px) scale(0.85)' },
          '60%': { opacity: '1', transform: 'translateY(2px) scale(1.04)' },
          '100%': { opacity: '1', transform: 'translateY(0) scale(1)' },
        },
        'bubble-pop': {
          '0%': { opacity: '0', transform: 'translateY(6px) scale(0.97)' },
          '100%': { opacity: '1', transform: 'translateY(0) scale(1)' },
        },
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'scale-in': {
          '0%': { opacity: '0', transform: 'scale(0.94)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        blink: { '0%,100%': { opacity: '1' }, '50%': { opacity: '0.15' } },
        'glow-pulse': {
          '0%,100%': { opacity: '0.55' },
          '50%': { opacity: '0.95' },
        },
        float: {
          '0%,100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-3px)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
      animation: {
        'toast-in': 'toast-in 0.34s cubic-bezier(0.22, 1, 0.36, 1)',
        'bubble-pop': 'bubble-pop 0.25s ease-out',
        'fade-up': 'fade-up 0.4s ease-out both',
        'scale-in': 'scale-in 0.22s ease-out',
        blink: 'blink 1s step-start infinite',
        'glow-pulse': 'glow-pulse 3.5s ease-in-out infinite',
        float: 'float 4s ease-in-out infinite',
        shimmer: 'shimmer 2.2s linear infinite',
      },
    },
  },
  plugins: [],
};
