import { createRequire } from 'module';

var require = createRequire(import.meta.url);
var module = { exports: {} };

/** @type {import('tailwindcss').Config} */
const config = {
  content: ["./app/**/*.{js,jsx}", "./components/**/*.{js,jsx}", "./data/**/*.js"],
  theme: {
    extend: {
      // Brand colours come from the restaurant settings (CSS variables); the rest is fixed
      colors: {
        espresso: "rgb(var(--c-text) / <alpha-value>)",
        bark: "rgb(var(--c-text) / 0.88)",
        wood: "rgb(var(--c-text) / 0.55)",
        cream: "rgb(var(--c-bg) / <alpha-value>)",
        sand: "rgb(var(--c-surface) / <alpha-value>)",
        linen: "rgb(var(--c-surface) / 0.9)",
        gold: "rgb(var(--c-accent) / <alpha-value>)",
        brass: "rgb(var(--c-accent-soft) / <alpha-value>)",
        clay: "#FF7A5C",
        olive: "#A9C46C",
        surface: "rgb(var(--c-surface) / <alpha-value>)",
        panel: "rgb(var(--c-panel) / <alpha-value>)",
      },
      fontFamily: {
        display: ["var(--font-display)", "serif"],
        heading: ["var(--font-heading)", "sans-serif"],
        body: ["var(--font-body)", "sans-serif"],
        latin: ["var(--font-latin)", "serif"],
      },
      boxShadow: {
        soft: "0 18px 50px -24px rgba(36, 22, 16, 0.45)",
        card: "0 10px 30px -18px rgba(36, 22, 16, 0.5)",
      },
      borderRadius: { xl2: "1.75rem" },
      maxWidth: { shell: "78rem" },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(18px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "slow-zoom": {
          "0%": { transform: "scale(1.02)" },
          "100%": { transform: "scale(1.12)" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.7s cubic-bezier(0.22, 1, 0.36, 1) both",
        "slow-zoom": "slow-zoom 24s ease-in-out infinite alternate",
      },
    },
  },
  plugins: [],
};

export default config;
