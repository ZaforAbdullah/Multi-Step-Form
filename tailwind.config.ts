import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Primary colors from style guide
        primary: {
          blue: 'hsl(213, 96%, 18%)', // Blue 950
          purple: 'hsl(243, 100%, 62%)', // Purple 600
          'light-blue': 'hsl(228, 100%, 84%)', // Blue 300
          'pastel-blue': 'hsl(206, 94%, 87%)', // Blue 200
          red: 'hsl(354, 84%, 57%)', // Red 500
        },
        // Neutral colors from style guide
        neutral: {
          gray: 'hsl(231, 11%, 45%)', // Darker grey for better contrast (was 63%)
          'light-purple': 'hsl(229, 24%, 87%)', // Purple 200
          'very-light-blue': 'hsl(218, 100%, 97%)', // Blue 100
          alabaster: 'hsl(231, 100%, 99%)', // Blue 50
          white: 'hsl(0, 100%, 100%)', // White
        },
        // Default border color
        border: 'hsl(229, 24%, 87%)', // Using light purple as default border
      },
      fontFamily: {
        ubuntu: ['Ubuntu', 'sans-serif'],
      },
      fontSize: {
        body: '16px', // Body copy size from style guide
      },
      fontWeight: {
        normal: '400',
        medium: '500',
        bold: '700',
      },
      screens: {
        sm: '640px',
        md: '768px',
        lg: '1024px',
        xl: '1280px',
        '2xl': '1536px',
      },
      backgroundImage: {
        'sidebar-desktop': "url('/src/icon/bg-sidebar-desktop.svg')",
        'sidebar-mobile': "url('/src/icon/bg-sidebar-mobile.svg')",
      },
    },
  },
  plugins: [],
};

export default config;
