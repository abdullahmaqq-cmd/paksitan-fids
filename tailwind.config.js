/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        aviation: {
          bg: 'var(--av-bg)',
          card: 'var(--av-card)',
          border: 'var(--av-border)',
          accent: 'var(--av-accent)',
          accentHover: 'var(--av-accent-hover)',
          text: 'var(--av-text)',
          muted: 'var(--av-muted)',
          accentSubtle: 'var(--av-accent-subtle)', // Subtle highlight background
        }
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'sans-serif'],
        technical: ['"IBM Plex Sans"', 'monospace'],
      },
      boxShadow: {
        'subtle': '0 4px 20px -2px rgba(0, 0, 0, 0.05)',
        'aviation': '0 8px 30px rgb(0 0 0 / 0.15)',
      }
    },
  },
  plugins: [],
}
