/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#080808',
        coal: '#121212',
        coal2: '#1a1a1a',
        gold: {
          DEFAULT: '#D4AF37',
          light: '#F5DE9A',
          pale: '#FBF3D5',
          deep: '#9A7B24',
        },
        ivory: '#F5F0E6',
        muted: '#B8B0A0',
      },
      fontFamily: {
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        letter: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
      },
      boxShadow: {
        gold: '0 0 24px rgba(212,175,55,0.35), 0 0 64px rgba(212,175,55,0.12)',
        goldsm: '0 0 12px rgba(212,175,55,0.28)',
        card: '0 18px 50px rgba(0,0,0,0.55)',
      },
    },
  },
  plugins: [],
};
