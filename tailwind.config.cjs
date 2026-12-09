module.exports = {
  content: ['./src/index.html', './src/scripts/**/*.js'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        inter: ['Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        brand: {
          indigo: '#4F46E5',
          indigoHover: '#4338CA',
          indigoSoft: '#EEF2FF',
          deep: '#1E1B4B',
          amber: '#F59E0B',
          amberSoft: '#FEF3C7',
          shell: '#F5F7FB',
          outer: '#E8ECF4',
        }
      },
      boxShadow: {
        card: '0 4px 20px -2px rgba(15, 23, 42, 0.04)',
        cardHover: '0 10px 28px -4px rgba(79, 70, 229, 0.08)',
        shell: '0 24px 60px -15px rgba(15, 23, 42, 0.09)',
        fab: '0 10px 25px -5px rgba(79, 70, 229, 0.45)',
      }
    }
  }
};
