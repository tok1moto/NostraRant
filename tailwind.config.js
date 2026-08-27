/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f0fdf4',
          100: '#dcfce7',
          200: '#bbf7d0',
          300: '#86efac',
          400: '#4ade80',
          500: '#22c55e',
          600: '#16a34a',
          700: '#15803d',
          800: '#166534',
          900: '#14532d',
          accent: '#10b981',
          gold: '#f59e0b',
          cyan: '#06b6d4',
          purple: '#8b5cf6',
          danger: '#ef4444'
        },
        neu: {
          bg: '#0B0F17',
          surface: '#111622',
          surfaceLight: '#171E2E',
          surfaceHover: '#1B2336',
          border: 'rgba(255, 255, 255, 0.06)',
          borderLight: 'rgba(255, 255, 255, 0.12)',
          borderSubtle: 'rgba(255, 255, 255, 0.03)',
          accent: '#10b981',
          accentMuted: 'rgba(16, 185, 129, 0.12)',
          muted: '#8A98A8',
          text: '#F1F5F9',
          subtext: '#94A3B8'
        },
        dark: {
          base: '#0B0F17',
          card: '#111622',
          cardHover: '#171E2E',
          border: '#1E2738',
          muted: '#94A3B8'
        }
      },
      fontFamily: {
        sans: ['Outfit', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace']
      },
      boxShadow: {
        'neu-flat': '5px 5px 12px rgba(0, 0, 0, 0.5), -4px -4px 10px rgba(255, 255, 255, 0.03)',
        'neu-flat-hover': '7px 7px 16px rgba(0, 0, 0, 0.6), -5px -5px 12px rgba(255, 255, 255, 0.04)',
        'neu-raised': '10px 10px 24px rgba(0, 0, 0, 0.65), -8px -8px 20px rgba(255, 255, 255, 0.04)',
        'neu-inset': 'inset 3px 3px 6px rgba(0, 0, 0, 0.6), inset -2px -2px 5px rgba(255, 255, 255, 0.03)',
        'neu-inset-sm': 'inset 2px 2px 4px rgba(0, 0, 0, 0.5), inset -1px -1px 3px rgba(255, 255, 255, 0.025)',
        'neu-btn': '3px 3px 8px rgba(0, 0, 0, 0.45), -2px -2px 6px rgba(255, 255, 255, 0.03)',
        'neu-btn-active': 'inset 2px 2px 5px rgba(0, 0, 0, 0.6), inset -1px -1px 3px rgba(255, 255, 255, 0.03)',
        'neu-glow-emerald': '0 0 20px -3px rgba(16, 185, 129, 0.25), 4px 4px 10px rgba(0, 0, 0, 0.4)',
        'glow-emerald': '0 0 20px -4px rgba(16, 185, 129, 0.25)',
        'glow-cyan': '0 0 20px -4px rgba(6, 182, 212, 0.25)',
        'glow-purple': '0 0 20px -4px rgba(139, 92, 246, 0.25)',
        'glow-amber': '0 0 20px -4px rgba(245, 158, 11, 0.25)',
        'glow-rose': '0 0 20px -4px rgba(244, 63, 94, 0.25)',
      },
      animation: {
        'pulse-subtle': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'float': 'float 6s ease-in-out infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-4px)' }
        }
      }
    },
  },
  plugins: [],
}
