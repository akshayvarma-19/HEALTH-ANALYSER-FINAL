/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        gov: {
          blue: {
            50: '#f0f6fc',
            100: '#e1edf8',
            200: '#bcd7f1',
            300: '#83b6e7',
            400: '#4392da',
            500: '#1d75c7',
            600: '#125aa3',
            700: '#104984',
            800: '#113e6d',
            900: '#13355b',
            950: '#0d223c',
          },
          teal: {
            50: '#f0fdfa',
            100: '#ccfbf1',
            200: '#99f6e4',
            300: '#5eead4',
            400: '#2dd4bf',
            500: '#14b8a6',
            600: '#0d9488',
            700: '#0f766e',
            800: '#115e59',
            900: '#134e4a',
            950: '#042f2e',
          }
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 2px 12px 0 rgba(0, 0, 0, 0.05)',
        'soft-md': '0 4px 20px -2px rgba(0, 0, 0, 0.07)',
      }
    },
  },
  plugins: [],
}
