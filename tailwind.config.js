// tailwind.config.js
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#1B4F8A',       // Brand blue — use this everywhere
        'primary-dark': '#163f6e', // Darker shade for hover states
        'primary-light': '#2563eb', // Lighter shade for accents
      },
      fontFamily: {
        sans: ['Arial', 'Helvetica', 'sans-serif'], // Brand font
      },
      spacing: {
        'grid': '8px',            // Base 8px grid unit
      },
      minHeight: {
        'touch': '44px',          // Minimum touch target (accessibility)
      },
      minWidth: {
        'touch': '44px',
      },
      borderRadius: {
        'xl':  '12px',
        '2xl': '16px',
      },
      boxShadow: {
        'card': '0 1px 3px 0 rgb(0 0 0 / 0.08), 0 1px 2px -1px rgb(0 0 0 / 0.06)',
        'card-hover': '0 4px 12px 0 rgb(0 0 0 / 0.10)',
      },
      animation: {
        'fade-in': 'fadeIn 0.2s ease-in-out',
        'slide-up': 'slideUp 0.3s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%':   { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%':   { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
};