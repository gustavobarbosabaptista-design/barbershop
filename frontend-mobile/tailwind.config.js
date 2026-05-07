/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./App.{js,jsx,ts,tsx}', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#b5710b',
        'primary-dark': '#91540d',
        'primary-light': '#e5a91e',
      },
    },
  },
  plugins: [],
};
