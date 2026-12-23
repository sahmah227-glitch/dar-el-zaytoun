/** @type {import('tailwindcss').Config} */
const config = {
  content: ["./app/**/*.{js,jsx}", "./components/**/*.{js,jsx}", "./data/**/*.js"],
  theme: {
    extend: {
      colors: {
        espresso: "#241610",
        bark: "#3B241A",
        wood: "#5A3726",
        cream: "#FBF6EC",
        sand: "#F0E4CE",
        linen: "#E4D3B6",
        gold: "#C9A227",
        brass: "#A9812E",
        clay: "#A6452A",
        olive: "#5C6B3C",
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
