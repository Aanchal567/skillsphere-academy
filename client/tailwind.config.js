/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Bricolage Grotesque"', 'system-ui', 'sans-serif'],
        sans: ['Manrope', 'system-ui', 'sans-serif'],
      },
      colors: {
        navy: {
          50: '#f3f5fa',
          100: '#e3e8f3',
          200: '#c8d1e6',
          300: '#9fadd0',
          400: '#6f81b3',
          500: '#4b5f96',
          600: '#37487a',
          700: '#2a3862',
          800: '#1d2848',
          900: '#121a35',
          950: '#0a0f24',
        },
        brand: {
          50: '#f5f1ff',
          100: '#ece5ff',
          200: '#d9ccff',
          300: '#bda6ff',
          400: '#9d78fb',
          500: '#8250f4',
          600: '#6d33e6',
          700: '#5b25c9',
          800: '#4a21a1',
          900: '#3d1f80',
        },
      },
      boxShadow: {
        card: '0 1px 2px rgba(10,15,36,.04), 0 8px 24px -8px rgba(10,15,36,.10)',
        lift: '0 2px 4px rgba(10,15,36,.05), 0 24px 48px -16px rgba(91,37,201,.28)',
      },
      keyframes: {
        floaty: {
          '0%,100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        rise: {
          '0%': { opacity: 0, transform: 'translateY(14px)' },
          '100%': { opacity: 1, transform: 'translateY(0)' },
        },
        shimmer: {
          '100%': { transform: 'translateX(100%)' },
        },
      },
      animation: {
        floaty: 'floaty 6s ease-in-out infinite',
        'floaty-slow': 'floaty 8s ease-in-out infinite',
        rise: 'rise .6s cubic-bezier(.2,.7,.2,1) both',
      },
    },
  },
  plugins: [],
};
