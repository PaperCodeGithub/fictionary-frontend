/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        void: '#07080a',
        obsidian: '#0f0e11',
        charcoal: '#161418',
        gold: {
          DEFAULT: '#c5a059',
          bright: '#d9bc7a',
          muted: '#8c7240',
        },
        crimson: {
          DEFAULT: '#8b1e24',
          bright: '#a94850',
          deep: '#4d1317',
        },
        parchment: {
          DEFAULT: '#ebe3d5',
          muted: '#a99e90',
        },
      },
      fontFamily: {
        display: ['"Cinzel Decorative"', 'Georgia', 'serif'],
        title: ['"Cinzel"', 'Georgia', 'serif'],
        body: ['"Crimson Pro"', 'Georgia', 'serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
        pixel: ['"Cinzel"', 'Georgia', 'serif'],
      },
      screens: {
        lg1000: '1000px',
      },
    },
  },
  plugins: ['tailwindcss-filters'],
};
