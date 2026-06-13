/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        background: '#fafaf8',
        surface: '#ffffff',
        border: '#e7e7e7',
        accent: '#5b5ce6',
        'accent-hover': '#4c4dbd',
        primary: '#171717',
        secondary: '#737373',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
      boxShadow: {
        premium: '0 2px 12px -2px rgba(0, 0, 0, 0.05), 0 4px 24px -4px rgba(0, 0, 0, 0.04)',
      },
    },
  },
  plugins: [],
}
