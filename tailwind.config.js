/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{vue,js}',
  ],
  theme: {
    extend: {
      fontFamily: {
        heading: ['"Times New Roman"', 'Times', 'serif'],
      },
      // Heading scale — use `text-h1` / `text-h2` on elements so JIT always emits utilities.
      fontSize: {
        h1: ['3.125rem', { lineHeight: '1.2' }],
        h2: ['2.5rem', { lineHeight: '1.2' }],
        h3: ['1.875rem', { lineHeight: '1.2' }],
        h4: ['1.5rem', { lineHeight: '1.2' }],
      },
      colors: {
        calculator: {
          bg: '#262c2d',
          fg: '#ffffc0',
        },
        results: {
          bg: '#fffea8',
          fg: '#222222',
          inner: '#ffe857',
        },
      },
    },
  },
  plugins: [],
}
