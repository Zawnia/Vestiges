/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        background: 'hsl(var(--background))',
        card: 'hsl(var(--card))',
        primary: 'hsl(var(--primary))',
        secondary: 'hsl(var(--secondary))',
        muted: 'hsl(var(--muted))',
        foreground: 'hsl(var(--foreground))',
        border: 'hsl(var(--border))',
      },
      fontFamily: {
        display: ['"Cinzel"', 'serif'],
        sans: ['Inter', 'ui-sans-serif', 'system-ui'],
      },
      boxShadow: {
        glow: '0 10px 40px rgba(124, 58, 237, 0.25)',
      },
      backgroundImage: {
        'starfield':
          'radial-gradient(800px circle at 20% 20%, rgba(124,58,237,0.12), transparent 40%), radial-gradient(700px circle at 80% 0%, rgba(245,158,11,0.12), transparent 35%), radial-gradient(600px circle at 50% 80%, rgba(56,189,248,0.12), transparent 35%)',
      },
    },
  },
  plugins: [],
}
