import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        green: {
          deep: "#14503A",
          primary: "#1F6B4A",
          accent: "#3E9D78",
          light: "#6FC2A0",
        },

        brass: {
          DEFAULT: "#C8A24A",
          soft: "#E0C484",
          deep: "#8E6F26",
        },
        sage: "#9DBBAA",
        sand: "#E7DCC7",
        dark: {
          bg: "#0A1210",
          surface: "#101A16",
          raised: "#16221D",
        },
        light: {
          bg: "#F4F1EA",
          surface: "#FBF9F4",
          raised: "#FFFFFF",
        },
      },
      fontFamily: {
        display: ["var(--font-syne)", "sans-serif"],
        body: ["var(--font-dm-sans)", "sans-serif"],
        label: ["var(--font-space-grotesk)", "monospace"],
      },
      maxWidth: {
        container: "1400px",
      },
      letterSpacing: {
        eyebrow: "0.32em",
      },
      boxShadow: {
        glow: "0 0 45px rgba(62,157,120,0.18)",
        "glow-lg": "0 0 70px rgba(62,157,120,0.24)",
        brass: "0 0 40px rgba(200,162,74,0.20)",
        soft: "0 18px 50px -20px rgba(31,90,63,0.30)",
        panel: "0 1px 0 0 rgba(255,255,255,0.05) inset, 0 20px 50px -28px rgba(8,20,16,0.55)",
        lift: "0 28px 70px -30px rgba(8,20,16,0.60)",
      },
      transitionTimingFunction: {
        "out-expo": "cubic-bezier(0.16, 1, 0.3, 1)",
        "in-out-soft": "cubic-bezier(0.21, 0.47, 0.32, 0.98)",
      },
      keyframes: {
        marquee: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
        "marquee-reverse": {
          "0%": { transform: "translateX(-50%)" },
          "100%": { transform: "translateX(0)" },
        },
        "spin-slow": {
          "0%": { transform: "rotate(0deg)" },
          "100%": { transform: "rotate(360deg)" },
        },
        "spin-rev": {
          "0%": { transform: "rotate(360deg)" },
          "100%": { transform: "rotate(0deg)" },
        },
        "glow-pulse": {
          "0%, 100%": { boxShadow: "0 0 20px rgba(62,157,120,0.25)" },
          "50%": { boxShadow: "0 0 40px rgba(62,157,120,0.45)" },
        },
        "bounce-subtle": {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(8px)" },
        },
        aurora: {
          "0%, 100%": { transform: "translate3d(0,0,0) scale(1)", opacity: "0.9" },
          "50%": { transform: "translate3d(0,-5%,0) scale(1.1)", opacity: "1" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-10px)" },
        },
        "float-slow": {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-16px)" },
        },
        shimmer: {
          "0%": { transform: "translateX(-130%)" },
          "100%": { transform: "translateX(130%)" },
        },

        "gradient-pan": {
          "0%, 100%": { backgroundPosition: "0% 50%" },
          "50%": { backgroundPosition: "100% 50%" },
        },
        "ring-pulse": {
          "0%": { transform: "scale(0.92)", opacity: "0.55" },
          "70%, 100%": { transform: "scale(1.25)", opacity: "0" },
        },
      },
      animation: {
        marquee: "marquee 40s linear infinite",
        "marquee-reverse": "marquee-reverse 40s linear infinite",
        "spin-slow": "spin-slow 30s linear infinite",
        "spin-rev": "spin-rev 45s linear infinite",
        "glow-pulse": "glow-pulse 2.6s ease-in-out infinite",
        "bounce-subtle": "bounce-subtle 2s ease-in-out infinite",
        aurora: "aurora 14s ease-in-out infinite",
        float: "float 6s ease-in-out infinite",
        "float-slow": "float-slow 8s ease-in-out infinite",
        shimmer: "shimmer 3s ease-in-out infinite",
        "gradient-pan": "gradient-pan 9s ease-in-out infinite",
        "ring-pulse": "ring-pulse 2.8s ease-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
