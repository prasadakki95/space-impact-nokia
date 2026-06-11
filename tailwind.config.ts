import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        'nokia-bg': '#0a0a0a',
        'nokia-lcd': '#c8d9a0',
        'nokia-lcd-bright': '#e8f5b0',
        'nokia-lcd-dim': '#a0b878',
        'nokia-shell': '#1a1a2e',
        'nokia-bezel': '#0d1f0d',
      },
      fontFamily: {
        pixel: ['"Press Start 2P"', 'monospace'],
      },
    },
  },
  plugins: [],
};
export default config;
