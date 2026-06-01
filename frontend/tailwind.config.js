export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Syne"', 'sans-serif'],
        body: ['"DM Sans"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      colors: {
        bg: { primary: '#0b0f1a', card: '#111827', card2: '#161d2e' },
        gold: { DEFAULT: '#c9a84c', light: '#e6c97a', dark: '#9a7a32' },
        accent: { green: '#00c896', red: '#ff4d6d' },
      },
    },
  },
  plugins: [],
}
