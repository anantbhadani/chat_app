/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: '#4913ec',
        'background-light': '#f6f6f8',
        'background-dark': '#151022',
        'cyber-cyan': '#00FFFF',
        'cyber-magenta': '#FF00FF',
        'cyber-violet': '#8F00FF',
        'panel-light': 'rgba(255, 255, 255, 0.5)',
        'panel-dark': 'rgba(44, 35, 72, 0.25)',
        'text-light-primary': '#1f2937',
        'text-dark-primary': '#e5e7eb',
        'text-light-secondary': '#6b7280',
        'text-dark-secondary': '#a092c9',
        'accent-cyan': '#00FFFF',
        'accent-magenta': '#FF00FF',
        'accent-violet': '#8F00FF',
        dark: {
          sidebar: '#1A1A2E',
          panel: '#282840',
          chat: '#1A1A2E',
          bubble: '#3A3A5E',
          purple: {
            light: '#4A3B7A',
            medium: '#5C4B9A',
            dark: '#6A3B9A',
            bright: '#9A4BCA',
          },
          teal: '#00C0C0',
        },
      },
      fontFamily: {
        display: ['Inter', 'sans-serif'],
        heading: ['Poppins', 'sans-serif'],
      },
      borderRadius: {
        DEFAULT: '1rem',
        lg: '1.5rem',
        xl: '2rem',
        full: '9999px',
      },
      boxShadow: {
        'neumorphic-light-inset': 'inset 5px 5px 10px #d4d6d9, inset -5px -5px 10px #ffffff',
        'neumorphic-dark-inset': 'inset 4px 4px 8px #0f0b18, inset -4px -4px 8px #1b152c',
        'primary-glow': '0 0 20px rgba(73, 19, 236, 0.3)',
        'cyan-glow': '0 0 20px rgba(0, 255, 255, 0.3)',
      },
    },
  },
  plugins: [require('@tailwindcss/forms')],
}

