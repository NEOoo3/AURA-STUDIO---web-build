/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ["'Bebas Neue'", "sans-serif"],
        mono: ["'Space Mono'", "monospace"],
        sans: ["'Inter'", "sans-serif"],
      },
      colors: {
        void: "#030303",
        "aura-blue": "#3B82F6",
        "aura-violet": "#8B5CF6",
        "aura-cyan": "#06B6D4",
      },
      letterSpacing: {
        tightest: "-0.05em",
      },
      lineHeight: {
        none: "0.85",
      },
    },
  },
  plugins: [],
};