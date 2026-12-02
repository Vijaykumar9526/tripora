import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    screens: {
      xs: '390px',
      sm: '640px',
      md: '768px',
      lg: '1024px',
      xl: '1280px',
      '2xl': '1440px',
    },
    extend: {
      colors: {
        brand: {
          emerald: '#059669',
          deep: '#047857',
          bright: '#10B981',
          dark: '#065F46',
          mint: '#D1FAE5',
          'mint-soft': '#ECFDF5',
        },
        surface: {
          DEFAULT: '#FFFFFF',
          neutral: '#F2F4F2',
          subtle: '#F8FAF8',
          border: '#E5E7EB',
        },
        ink: {
          DEFAULT: '#111827',
          muted: '#6B7280',
          subtle: '#9CA3AF',
        },
      },
      fontFamily: {
        heading: ['Outfit', 'sans-serif'],
        sans: ['Manrope', 'sans-serif'],
      },
      borderRadius: {
        card: '12px',
        control: '10px',
        chip: '9999px',
      },
      backgroundImage: {
        'brand-gradient': 'linear-gradient(135deg, #059669 0%, #047857 50%, #10B981 100%)',
        'mint-glow':
          'radial-gradient(circle at 50% 0%, rgba(209, 250, 229, 0.45) 0%, rgba(255, 255, 255, 0) 65%)',
      },
      boxShadow: {
        card: '0 1px 3px rgba(17, 24, 39, 0.04), 0 4px 16px rgba(17, 24, 39, 0.04)',
        elevated: '0 8px 30px rgba(6, 95, 70, 0.08), 0 2px 8px rgba(17, 24, 39, 0.04)',
      },
    },
  },
  plugins: [],
};

export default config;
