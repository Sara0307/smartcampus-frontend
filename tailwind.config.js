/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#1e3a8a', // Bleu profond
          light: '#3b82f6',
          dark: '#1e3a8a',
        },
        accent: {
          DEFAULT: '#f59e0b', // Ambre/Or
          light: '#fbbf24',
          dark: '#d97706',
        },
        background: '#f8fafc',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
