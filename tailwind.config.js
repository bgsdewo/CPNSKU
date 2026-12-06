/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['Nunito', 'system-ui', 'sans-serif'] },
      colors: {
        brand: { DEFAULT: '#1C64B8', dark: '#154C8C', light: '#E3EEFB' },
        ok: { DEFAULT: '#2F9E44', dark: '#1F7A35', light: '#D3F9D8' },
        flag: { DEFAULT: '#F59F00', dark: '#C47F00', light: '#FFF3D6' },
        bg: '#F4F6FA',
        ink: '#1B2430',
        muted: '#5B6573',
        line: '#E1E6EE',
        wrong: { DEFAULT: '#E03131', dark: '#B02525', light: '#FFE3E3' },
      },
      borderRadius: { btn: '14px' },
    },
  },
  plugins: [],
};
