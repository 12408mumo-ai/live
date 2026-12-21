/** @type {import('tailwindcss').Config} */
// The palette is wired to CSS custom properties (RGB triplets, set on :root
// in index.css and overridden per-proposal by the chosen theme), so the
// recipient experience re-skins itself while the admin stays Black & Gold.
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: 'rgb(var(--color-bg) / <alpha-value>)',
        coal: 'rgb(var(--color-surface) / <alpha-value>)',
        coal2: 'rgb(var(--color-surface) / <alpha-value>)',
        gold: {
          DEFAULT: 'rgb(var(--color-accent) / <alpha-value>)',
          light: 'rgb(var(--color-accent2) / <alpha-value>)',
          pale: 'rgb(var(--color-accent-pale) / <alpha-value>)',
          deep: 'rgb(var(--color-accent-deep) / <alpha-value>)',
        },
        ivory: 'rgb(var(--color-text) / <alpha-value>)',
        muted: 'rgb(var(--color-muted) / <alpha-value>)',
      },
      fontFamily: {
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        letter: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
      },
      boxShadow: {
        gold: '0 0 24px rgb(var(--color-accent) / 0.35), 0 0 64px rgb(var(--color-accent) / 0.12)',
        goldsm: '0 0 12px rgb(var(--color-accent) / 0.28)',
        card: '0 18px 50px rgba(0,0,0,0.55)',
      },
    },
  },
  plugins: [],
};
