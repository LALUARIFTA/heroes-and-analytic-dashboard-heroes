export default {
  content: ['./index.html', './src/**/*.js'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter Variable', 'Plus Jakarta Sans Variable', 'sans-serif'],
        display: ['Plus Jakarta Sans Variable', 'Inter Variable', 'sans-serif'],
      },
      colors: {
        primary: {
          50: '#EEF2FF',
          100: '#E0E7FF',
          200: '#C7D2FE',
          500: '#6366F1',
          600: '#4F46E5',
          700: '#4338CA',
        },
        accent: {
          400: '#FBBF24',
          500: '#F59E0B',
          600: '#D97706',
        },
        canvas: '#F5F7FB',
      },
      boxShadow: {
        card: '0 1px 3px rgba(15, 23, 42, 0.04), 0 4px 14px rgba(15, 23, 42, 0.03)',

        tooltip: '0 8px 24px rgba(15, 23, 42, 0.12)',
      },
    },
  },
};
