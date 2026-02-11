/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ecco: {
          base: '#0A0E17',
          surface1: '#111827',
          surface2: '#1F2937',
          primary: '#3B82F6',
          fire: '#FF6B35',
          success: '#10B981',
          'text-primary': '#F9FAFB',
        },
      },
      fontFamily: {
        brand: ["'Space Grotesk'", 'sans-serif'],
        ui: ["'Inter'", 'sans-serif'],
        data: ["'JetBrains Mono'", 'monospace'],
      },
    },
  },
  plugins: [],
};
