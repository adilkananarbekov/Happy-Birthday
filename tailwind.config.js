/** @type {import('tailwindcss').Config} */
export default {
    content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
    theme: {
        extend: {
            fontFamily: {
                mono: ['"JetBrains Mono"', 'monospace'],
                sans: ['"Inter"', 'system-ui', 'sans-serif'],
            },
            colors: {
                iron: {
                    50: '#f6f6f8',
                    100: '#ececf1',
                    200: '#d5d6e0',
                    300: '#b1b3c5',
                    400: '#8688a5',
                    500: '#676a8a',
                    600: '#525472',
                    700: '#44455d',
                    800: '#3b3c4f',
                    900: '#343544',
                    950: '#1a1a2e',
                },
                acid: {
                    pink: '#ff2d75',
                    blue: '#00d4ff',
                    purple: '#7b2dff',
                    green: '#00ff88',
                },
            },
            animation: {
                'float': 'float 6s ease-in-out infinite',
                'bubble': 'bubble 4s ease-in infinite',
                'glow-pulse': 'glow-pulse 2s ease-in-out infinite',
                'spin-slow': 'spin 20s linear infinite',
            },
            keyframes: {
                float: {
                    '0%, 100%': { transform: 'translateY(0px)' },
                    '50%': { transform: 'translateY(-20px)' },
                },
                bubble: {
                    '0%': { transform: 'translateY(100%) scale(0)', opacity: '0' },
                    '10%': { opacity: '0.6' },
                    '100%': { transform: 'translateY(-100vh) scale(1)', opacity: '0' },
                },
                'glow-pulse': {
                    '0%, 100%': { boxShadow: '0 0 20px rgba(0, 212, 255, 0.3)' },
                    '50%': { boxShadow: '0 0 40px rgba(0, 212, 255, 0.6)' },
                },
            },
        },
    },
    plugins: [],
};
