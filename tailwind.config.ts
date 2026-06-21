import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./pages/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./app/**/*.{ts,tsx}",
    "./src/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: '#7C3AED',
          light: '#9D69F3',
          dark: '#5B21B6',
          muted: '#7C3AED22'
        },
        surface: {
          DEFAULT: '#111111',
          card: '#1C1C1C',
          border: '#2A2A2A',
          hover: '#252525'
        },
        stage: {
          ideation: '#6B7280',
          scripting: '#3B82F6',
          filming: '#F97316',
          editing: '#EAB308',
          thumbnail: '#EC4899',
          caption: '#14B8A6',
          approval: '#F59E0B',
          scheduled: '#6366F1',
          published: '#22C55E'
        }
      },
      fontFamily: {
        display: ['Syne', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
        sans: ['Inter', 'sans-serif']
      }
    }
  },
  plugins: [],
};

export default config;
