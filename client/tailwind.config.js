/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ocean: {
          DEFAULT: '#112A46',
          dark: '#0A192B',
          light: '#1C4068',
        },
        teal: {
          DEFAULT: '#2A7B7E',
          dark: '#1F5D5F',
          light: '#3A9699',
        },
        sand: {
          DEFAULT: '#C8A46B',
          dark: '#A6834B',
          light: '#DFC496',
        },
        ivory: '#F8F6F2',
        navy: '#152232',
        slate: {
          text: '#64707D',
        },
        borderLight: '#E5E2DC',
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        display: ['"Plus Jakarta Sans"', 'Inter', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 12px 32px -6px rgba(28, 27, 26, 0.10)',
        card: '0 4px 18px -4px rgba(28, 27, 26, 0.06)',
      },
      keyframes: {
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(18px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        kenBurns: {
          '0%': { transform: 'scale(1)' },
          '50%': { transform: 'scale(1.06)' },
          '100%': { transform: 'scale(1)' },
        },
        modalPop: {
          '0%': { opacity: '0', transform: 'scale(0.96) translateY(8px)' },
          '100%': { opacity: '1', transform: 'scale(1) translateY(0)' },
        },
        shine: {
          '0%': { 'background-position': '100%' },
          '100%': { 'background-position': '-100%' },
        },
        marquee: {
          '0%': { transform: 'translateX(0%)' },
          '100%': { transform: 'translateX(-50%)' },
        },
      },
      animation: {
        'fade-up': 'fadeUp 0.7s cubic-bezier(0.22, 1, 0.36, 1) both',
        'fade-in': 'fadeIn 0.5s ease-out both',
        'ken-burns': 'kenBurns 24s ease-in-out infinite',
        'modal-pop': 'modalPop 0.3s cubic-bezier(0.22, 1, 0.36, 1) both',
        shine: 'shine 5s linear infinite',
        marquee: 'marquee 32s linear infinite',
      },
    },
  },
  plugins: [],
};
