export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['Inter', 'system-ui', 'sans-serif'] },
      colors: {
        bg: '#F8F9FC', line: '#E8EAF0', heading: '#171923', muted: '#737887',
        primary: { DEFAULT: '#6C63FF', hover: '#574FE6', soft: '#F0EFFF' },
        success: '#16A36A', warning: '#E8A23B', danger: '#E15B64'
      },
      boxShadow: { card: '0 1px 2px rgba(23,25,35,.04), 0 4px 16px rgba(23,25,35,.04)', lift: '0 8px 28px rgba(23,25,35,.09)' }
    }
  },
  plugins: []
};
