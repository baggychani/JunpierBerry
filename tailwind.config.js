/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Black Han Sans"', 'sans-serif'],
        body: ['"Noto Sans KR"', 'sans-serif'],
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
    },
  },
  plugins: [],
}
