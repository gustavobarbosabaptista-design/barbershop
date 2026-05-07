/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#fdf8ee',
          100: '#f9edcc',
          200: '#f3d98a',
          300: '#ecc148',
          400: '#e5a91e',
          500: '#d4900f',
          600: '#b5710b',
          700: '#91540d',
          800: '#784312',
          900: '#663813',
        },
      },
    },
  },
  plugins: [],
};
