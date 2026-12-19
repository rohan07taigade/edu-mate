/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
      colors: {
        primary: '#8B5CF6', // Electric violet
        secondary: '#6366F1', // Indigo
        dark: '#080812', // Midnight background
        light: '#F7F7FC', // Complementary light background
        highlight: '#C4B5FD',
        surface: '#19182D',
        border: '#302A49',
      }
    },
  },
  plugins: [],
}
