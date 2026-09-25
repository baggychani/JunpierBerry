/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Maplestory Display"', '"Apple SD Gothic Neo"', '"Malgun Gothic"', 'sans-serif'],
        body: ['Maplestory', '"Apple SD Gothic Neo"', '"Malgun Gothic"', 'sans-serif'],
      },
      colors: {
        maple: {
          orange: '#ff8a00',
          gold: '#ffc93c',
          brown: '#5a3921',
          leaf: '#4caf50',
          sky: '#8fd3f4',
          night: '#241a12',
        },
      },
      boxShadow: {
        pixel: '4px 4px 0 rgba(0,0,0,0.25)',
      },
      keyframes: {
        jiggle: {
          '0%, 100%': { transform: 'scale(1)' },
          '30%': { transform: 'scale(1.07)' },
          '55%': { transform: 'scale(0.97)' },
          '80%': { transform: 'scale(1.03)' },
        },
      },
      animation: {
        jiggle: 'jiggle 1.6s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
