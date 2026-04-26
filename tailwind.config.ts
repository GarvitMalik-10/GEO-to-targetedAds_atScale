import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: "#0a0a0b",
          50: "#161618",
          100: "#1c1c1f",
          200: "#26262a",
          300: "#34343a",
        },
        bone: {
          DEFAULT: "#f4f1ea",
          50: "#ebe7dd",
          100: "#d6d0c2",
          200: "#a8a193",
        },
        signal: {
          DEFAULT: "#d4ff3a",
          dim: "#9ec92a",
        },
        warn: "#ff6b3a",
      },
      fontFamily: {
        display: ['"GT America"', '"Neue Haas Grotesk"', '"Helvetica Neue"', "system-ui", "sans-serif"],
        mono: ['"Berkeley Mono"', '"JetBrains Mono"', '"IBM Plex Mono"', "ui-monospace", "monospace"],
        serif: ['"GT Sectra"', '"PP Editorial New"', "Georgia", "serif"],
      },
      letterSpacing: {
        tightest: "-0.04em",
      },
      animation: {
        "pulse-dot": "pulse-dot 1.4s ease-in-out infinite",
        "fade-up": "fade-up 0.5s ease-out forwards",
        "slide-in": "slide-in 0.4s ease-out forwards",
        "ticker": "ticker 20s linear infinite",
      },
      keyframes: {
        "pulse-dot": {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.3" },
        },
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "slide-in": {
          "0%": { opacity: "0", transform: "translateX(-12px)" },
          "100%": { opacity: "1", transform: "translateX(0)" },
        },
        "ticker": {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
