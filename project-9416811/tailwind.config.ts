/** @type {import('tailwindcss').Config} */
export default {
    content: [
      "./index.html",
      "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
      extend: {
        colors: {
          cyber: {
            black: '#0a0a0a',
            dark: '#111111',
            card: '#151515',
            panel: '#1a1a1a',
            neon: '#00ff41',
            cyan: '#00d9ff',
            danger: '#ff0055',
            warning: '#ff9900',
            text: '#e0e0e0',
            muted: '#b0b0b0',
            border: '#2a2a2a',
          }
        },
        fontFamily: {
          mono: ['"JetBrains Mono"', 'monospace'],
          sans: ['"Inter"', 'system-ui', 'sans-serif'],
        },
        animation: {
          'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
          'blink': 'blink 1s step-end infinite',
          'scan': 'scan 4s linear infinite',
          'glow': 'glow 2s ease-in-out infinite alternate',
          'slide-up': 'slideUp 0.6s ease-out forwards',
        },
        keyframes: {
          blink: {
            '0%, 100%': { opacity: '1' },
            '50%': { opacity: '0' },
          },
          scan: {
            '0%': { transform: 'translateY(-100%)' },
            '100%': { transform: 'translateY(100%)' },
          },
          glow: {
            '0%': { boxShadow: '0 0 5px #00ff41, 0 0 10px #00ff41' },
            '100%': { boxShadow: '0 0 10px #00ff41, 0 0 20px #00ff41' },
          },
          slideUp: {
            '0%': { opacity: '0', transform: 'translateY(30px)' },
            '100%': { opacity: '1', transform: 'translateY(0)' },
          },
        },
      },
    },
    plugins: [],
  }