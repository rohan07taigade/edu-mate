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
      fontSize: {
        xs: ['var(--type-meta)', { lineHeight: '1.4' }],
        sm: ['var(--type-support)', { lineHeight: '1.5' }],
        base: ['var(--type-body)', { lineHeight: 'var(--line-body)' }],
        lg: ['1.125rem', { lineHeight: '1.4' }],
        xl: ['1.25rem', { lineHeight: '1.35' }],
        '2xl': ['1.5rem', { lineHeight: '1.3' }],
        '3xl': ['var(--type-page-title)', { lineHeight: 'var(--line-heading)' }],
        '4xl': ['var(--type-display)', { lineHeight: '1.1' }],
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
