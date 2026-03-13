/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./App.{js,jsx,ts,tsx}', './src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        void: '#090014',
        magenta: '#FF00FF',
        cyan: '#00FFFF',
        orange: '#FF9900',
        surface: 'rgba(26,16,60,0.85)',
        'surface-solid': '#1A103C',
        'neon-pink': '#FF2FC8',
        'neon-blue': '#00D4FF',
        'dim-cyan': '#00808A',
        'dim-magenta': '#800080',
      },
      fontFamily: {
        orbitron: ['Orbitron_400Regular', 'Orbitron_700Bold'],
        'share-tech': ['ShareTechMono_400Regular'],
      },
      borderRadius: {
        none: '0px',
      },
    },
  },
  plugins: [],
};
