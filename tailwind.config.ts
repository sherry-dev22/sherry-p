import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "Georgia", "serif"],
      },
      colors: {
        canvas: "#0c0b0a",
        line: "#2a2826",
        surface: {
          DEFAULT: "#141312",
          raised: "#1c1b19",
        },
        accent: {
          DEFAULT: "#c4a052",
          hover: "#d4b56a",
          muted: "#8a7a5c",
        },
      },
      boxShadow: {
        soft: "0 24px 48px -12px rgba(0, 0, 0, 0.45)",
      },
    },
  },
  plugins: [],
};

export default config;
