/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        cinema: {
          red: '#e11d48',
          gold: '#f59e0b',
        },
      },
    },
  },
  plugins: [],
};
