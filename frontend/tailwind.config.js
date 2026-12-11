/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['Sora', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      colors: {
        ink: {
          950: '#080d1c',
          900: '#0d1428',
          800: '#161f3b',
          700: '#202c52',
          600: '#2d3b6b',
        },
        brand: {
          50: '#eef2ff',
          100: '#e0e7ff',
          200: '#c7d2fe',
          300: '#a5b4fc',
          400: '#818cf8',
          500: '#6366f1',
          600: '#4f46e5',
          700: '#4338ca',
          800: '#3730a3',
          900: '#312e81',
        },
        coral: {
          300: '#fda4af',
          400: '#fb7185',
          500: '#f43f5e',
          600: '#e11d48',
        },
        mint: {
          300: '#5eead4',
          400: '#2dd4bf',
          500: '#14b8a6',
        },
        sun: {
          300: '#fcd34d',
          400: '#fbbf24',
          500: '#f59e0b',
        },
      },
      boxShadow: {
        card: '0 20px 45px -28px rgba(8, 13, 28, 0.55)',
        lift: '0 30px 60px -30px rgba(8, 13, 28, 0.7)',
        glow: '0 0 0 1px rgba(99, 102, 241, 0.25), 0 18px 40px -24px rgba(79, 70, 229, 0.55)',
      },
      backgroundImage: {
        'mesh-light':
          'radial-gradient(60rem 40rem at 10% -10%, rgba(99,102,241,0.18), transparent 60%), radial-gradient(45rem 35rem at 100% 0%, rgba(244,63,94,0.14), transparent 60%), radial-gradient(40rem 30rem at 50% 110%, rgba(45,212,191,0.12), transparent 60%)',
        'mesh-dark':
          'radial-gradient(50rem 35rem at 0% 0%, rgba(99,102,241,0.35), transparent 60%), radial-gradient(40rem 30rem at 100% 10%, rgba(244,63,94,0.22), transparent 55%)',
      },
      animation: {
        'fade-in': 'fade-in 180ms ease-out',
        'slide-up': 'slide-up 220ms ease-out',
        'toast-in': 'slide-up 220ms ease-out',
      },
      keyframes: {
        'fade-in': { from: { opacity: '0' }, to: { opacity: '1' } },
        'slide-up': {
          from: { opacity: '0', transform: 'translateY(10px) scale(0.99)' },
          to: { opacity: '1', transform: 'translateY(0) scale(1)' },
        },
      },
    },
  },
  plugins: [],
};
