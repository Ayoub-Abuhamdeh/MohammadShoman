/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        olive: { DEFAULT: '#1F3A2E', deep: '#0F1A15', soft: '#2C4E3F' },
        gold: { DEFAULT: '#C9A24A', light: '#E2C47A', dark: '#8A6B22' },
        ivory: { DEFAULT: '#F5EFE0', dim: '#EAE1CB' },
        ink: '#1B1B1B',
      },
      fontFamily: {
        display: ['"Reem Kufi"', 'KufiFallback', 'sans-serif'],
        callig: ['"Aref Ruqaa"', 'RuqaaFallback', 'serif'],
        body: ['"Noto Naskh Arabic"', 'NaskhFallback', 'serif'],
      },
    },
  },
  plugins: [],
};
