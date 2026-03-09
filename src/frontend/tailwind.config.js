/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ['class'],
  content: [
    './pages/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './app/**/*.{ts,tsx}',
    './src/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        background: 'oklch(var(--background) / <alpha-value>)',
        foreground: 'oklch(var(--foreground) / <alpha-value>)',
        card: {
          DEFAULT: 'oklch(var(--card) / <alpha-value>)',
          foreground: 'oklch(var(--card-foreground) / <alpha-value>)',
        },
        popover: {
          DEFAULT: 'oklch(var(--popover) / <alpha-value>)',
          foreground: 'oklch(var(--popover-foreground) / <alpha-value>)',
        },
        primary: {
          DEFAULT: 'oklch(var(--primary) / <alpha-value>)',
          foreground: 'oklch(var(--primary-foreground) / <alpha-value>)',
        },
        secondary: {
          DEFAULT: 'oklch(var(--secondary) / <alpha-value>)',
          foreground: 'oklch(var(--secondary-foreground) / <alpha-value>)',
        },
        muted: {
          DEFAULT: 'oklch(var(--muted) / <alpha-value>)',
          foreground: 'oklch(var(--muted-foreground) / <alpha-value>)',
        },
        accent: {
          DEFAULT: 'oklch(var(--accent) / <alpha-value>)',
          foreground: 'oklch(var(--accent-foreground) / <alpha-value>)',
        },
        destructive: {
          DEFAULT: 'oklch(var(--destructive) / <alpha-value>)',
          foreground: 'oklch(var(--destructive-foreground) / <alpha-value>)',
        },
        border: 'oklch(var(--border) / <alpha-value>)',
        input: 'oklch(var(--input) / <alpha-value>)',
        ring: 'oklch(var(--ring) / <alpha-value>)',
        // PhonePe-specific tokens
        'phonepay-purple': 'oklch(var(--phonepay-purple) / <alpha-value>)',
        'phonepay-purple-dark': 'oklch(var(--phonepay-purple-dark) / <alpha-value>)',
        'phonepay-purple-light': 'oklch(var(--phonepay-purple-light) / <alpha-value>)',
        'phonepay-success': 'oklch(var(--phonepay-success) / <alpha-value>)',
        'phonepay-error': 'oklch(var(--phonepay-error) / <alpha-value>)',
        'phonepay-text-muted': 'oklch(var(--phonepay-text-muted) / <alpha-value>)',
      },
      fontFamily: {
        display: ['Bricolage Grotesque', 'sans-serif'],
        sans: ['Sora', 'sans-serif'],
        mono: ['Geist Mono', 'monospace'],
        'mono-tech': ['Geist Mono', 'monospace'],
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
        none: '0',
      },
      boxShadow: {
        'card': '0 2px 8px oklch(0.15 0.02 280 / 0.08), 0 1px 2px oklch(0.15 0.02 280 / 0.05)',
        'phonepay': '0 4px 24px oklch(0.38 0.2 305 / 0.2)',
        'success': '0 0 0 8px oklch(0.56 0.2 145 / 0.15), 0 0 32px oklch(0.56 0.2 145 / 0.3)',
        'error': '0 0 0 8px oklch(0.53 0.22 22 / 0.15), 0 0 32px oklch(0.53 0.22 22 / 0.3)',
      },
      animation: {
        'flux-pulse': 'flux-pulse 2.4s ease-in-out infinite',
        'panel-in': 'panel-in 0.22s ease-out forwards',
        'scale-bounce-in': 'scale-bounce-in 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) forwards',
        'shake': 'shake 0.7s ease-in-out forwards',
        'ripple': 'ripple-out 1.2s ease-out infinite',
        'slide-up-fade': 'slide-up-fade 0.4s ease-out forwards',
      },
      keyframes: {
        'flux-pulse': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.55' },
        },
        'panel-in': {
          from: { opacity: '0', transform: 'translateY(6px) scale(0.98)' },
          to: { opacity: '1', transform: 'translateY(0) scale(1)' },
        },
      },
    },
  },
  plugins: [
    require('tailwindcss-animate'),
    require('@tailwindcss/typography'),
  ],
};
