import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './lib/**/*.{js,ts,jsx,tsx,mdx}'
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif']
      },
      colors: {
        ink: '#071018',
        archive: '#0d1723',
        mist: '#c8d8df',
        ember: '#dfb36a',
        signal: '#74e7d4'
      },
      boxShadow: {
        glass: '0 24px 80px rgba(0,0,0,0.45)',
        glow: '0 0 34px rgba(116, 231, 212, 0.18)'
      },
      backgroundImage: {
        'radial-archive': 'radial-gradient(circle at 20% 0%, rgba(116,231,212,0.12), transparent 28%), radial-gradient(circle at 80% 12%, rgba(223,179,106,0.09), transparent 24%), linear-gradient(180deg, #071018 0%, #0d1723 52%, #08111a 100%)'
      }
    }
  },
  plugins: []
};

export default config;
