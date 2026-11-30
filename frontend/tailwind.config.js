/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        pulse: {
          cream: '#FEE1B8',
          slate: '#303843',
          terracotta: '#E07A5F',
          steel: '#3D5A80',
          card: '#F4F1DE',
          cardAlt: '#FFF3DF'
        }
      },
      fontFamily: {
        pixel: ['"Silkscreen"', '"Press Start 2P"', 'monospace'],
        retro: ['"Pixelify Sans"', '"VT323"', 'sans-serif']
      },
      boxShadow: {
        pixel: '4px 4px 0px #303843',
        'pixel-sm': '2px 2px 0px #303843',
        'pixel-lg': '6px 6px 0px #303843'
      }
    }
  },
  plugins: []
};
