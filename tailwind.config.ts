import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        'wp-ink': {
          950: '#080D18',
          900: '#0F172A',
          800: '#1A2436',
          700: '#273349',
          600: '#33415B',
        },
        'wp-slate': {
          500: '#64748B',
          400: '#94A3B8',
          300: '#CBD5E1',
          200: '#E2E8F0',
          100: '#F1F5F9',
          50: '#F8FAFC',
        },
        'wp-emerald': {
          600: '#059669',
          500: '#10B981',
          400: '#34D399',
        },
        'wp-gold': {
          500: '#D9A521',
          400: '#EAB308',
        },
        'wp-violet': { 500: '#8B5CF6' },
        'wp-red': { 500: '#EF4444' },
        'wp-amber': { 500: '#F59E0B' },
        'wp-blue': { 500: '#3B82F6' },
        'wp-paper': { DEFAULT: '#FBF8F1' },
      },
      fontFamily: {
        ui: ['Inter var', 'Inter', 'system-ui', 'sans-serif'],
        read: ['Source Serif 4', 'Charter', 'Georgia', 'serif'],
        display: ['Inter var', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'monospace'],
      },
      maxWidth: {
        'container-app': '1280px',
        'container-read': '38rem',
        'container-form': '32rem',
        'container-den': '1440px',
      },
    },
  },
  plugins: [],
};

export default config;
