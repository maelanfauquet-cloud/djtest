/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        base: '#09090F',
        card: '#131320',
        hover: '#1A1A2E',
        border: '#1E1E30',
        'border-muted': '#141420',
        'text-primary': '#E8E4DC',
        'text-muted': '#8B8FA8',
        accent: '#FF6B35',
        'accent-light': '#FFB347',
        'phase-peak': '#FF6B35',
        'phase-build': '#9B7FD7',
        'phase-open': '#6B8ED7',
      },
      fontFamily: {
        display: ['Syne', 'system-ui', 'sans-serif'],
        body: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      borderRadius: {
        card: '16px',
        badge: '6px',
        input: '10px',
        btn: '10px',
      },
      keyframes: {
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        pulseSoft: {
          '0%, 100%': { opacity: '0.6' },
          '50%': { opacity: '1' },
        },
      },
      animation: {
        fadeUp: 'fadeUp 0.5s ease-out both',
        pulseSoft: 'pulseSoft 1.8s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
