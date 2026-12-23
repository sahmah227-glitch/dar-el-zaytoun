/** @type {import('tailwindcss').Config} */
const config = {
  content: ["./app/**/*.{js,jsx}", "./components/**/*.{js,jsx}", "./data/**/*.js"],
  theme: {
    extend: {
      colors: {
        espresso: "#F3EFE7",
        bark: "#E6E0D4",
        wood: "#B7AFA1",
        cream: "#0C0B0A",
        sand: "#171614",
        linen: "#232120",
        gold: "#F2542D",
        brass: "#F09A72",
        clay: "#FF7A5C",
        olive: "#A9C46C",
        surface: "#141312",
        panel: "#0A0908",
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
