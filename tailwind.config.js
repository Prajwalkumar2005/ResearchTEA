/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        tea: {
          50: '#FBF8F3',
          100: '#F4ECE1',
          200: '#E8D7C2',
          300: '#D6BC9E',
          400: '#BE9B73',
          500: '#A47D4F',
          600: '#8A633B',
          700: '#6D4B2D',
          800: '#523722',
          900: '#3D2819',
          950: '#26170E',
        },
        matcha: {
          50: '#F4F7F2',
          100: '#E5ECE0',
          200: '#CDDCC4',
          300: '#AEC6A1',
          400: '#8AA97A',
          500: '#6E8F5D',
          600: '#567347',
          700: '#435B37',
          800: '#37492E',
          900: '#2F3E28',
        },
        amberGold: {
          DEFAULT: '#D97706',
          glow: '#F59E0B',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        serif: ['Merriweather', 'Georgia', 'serif'],
      }
    },
  },
  plugins: [],
}
