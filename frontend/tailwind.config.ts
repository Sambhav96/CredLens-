import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        'cs-bg': '#080C14',
        'cs-surface': '#0D1117',
        'cs-surface-mid': '#111827',
        'cs-surface-high': '#1A2235',
        'cs-border': 'rgba(255,255,255,0.06)',
        'cs-border-glow': 'rgba(6,182,212,0.25)',
        'cs-cyan': '#06B6D4',
        'cs-cyan-light': '#22D3EE',
        'cs-cyan-dark': '#0891B2',
        'cs-violet': '#7C3AED',
        'cs-violet-light': '#8B5CF6',
        'cs-violet-dark': '#6D28D9',
        'cs-green': '#10B981',
        'cs-green-light': '#34D399',
        'cs-amber': '#F59E0B',
        'cs-red': '#EF4444',
        'cs-pink': '#EC4899',
        'cs-text-primary': '#F9FAFB',
        'cs-text-secondary': '#9CA3AF',
        'cs-text-muted': '#6B7280',
      },
      boxShadow: {
        'glow-cyan': '0 0 20px rgba(6,182,212,0.4), 0 0 60px rgba(6,182,212,0.08)',
        'glow-violet': '0 0 20px rgba(124,58,237,0.4), 0 0 60px rgba(124,58,237,0.08)',
        'glow-green': '0 0 15px rgba(16,185,129,0.3)',
        'glow-amber': '0 0 15px rgba(245,158,11,0.3)',
        'glow-red': '0 0 15px rgba(239,68,68,0.3)',
        'card': '0 4px 24px rgba(0,0,0,0.4), 0 1px 4px rgba(0,0,0,0.2)',
        'card-hover': '0 8px 40px rgba(0,0,0,0.5), 0 0 0 1px rgba(6,182,212,0.2)',
      },
      backdropBlur: {
        '2px': '2px',
        '4px': '4px',
        '8px': '8px',
        '12px': '12px',
        '16px': '16px',
        '20px': '20px',
        '24px': '24px',
      },
      borderRadius: {
        'xl2': '20px',
        'xl3': '24px',
        'xl4': '32px',
      },
      animation: {
        'float': 'float 3s ease-in-out infinite',
        'pulse-glow': 'pulse-glow 2s ease-in-out infinite',
        'spin-slow': 'spin 8s linear infinite',
        'shimmer': 'shimmer 2s linear infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        'pulse-glow': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.6' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
    },
  },
  plugins: [],
};

export default config;
