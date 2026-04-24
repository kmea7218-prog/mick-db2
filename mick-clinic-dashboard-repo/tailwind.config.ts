import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Noto Sans TC"', "ui-sans-serif", "system-ui", "sans-serif"],
        serif: ['"Noto Serif TC"', "ui-serif", "Georgia", "serif"],
        display: ['"Noto Serif TC"', "ui-serif", "Georgia", "serif"],
        mono: ["ui-monospace", "SFMono-Regular", "Menlo", "Monaco", "monospace"],
      },
      colors: {
        // Warm paper-like background system
        cream: {
          DEFAULT: "#f7f3ee",
          50: "#fbf8f4",
          100: "#f7f3ee",
          200: "#f0ebe3",
          300: "#e5ddce",
          400: "#d4c7b0",
        },
        // Warm brown inks — the main text / nav family
        ink: {
          DEFAULT: "#1e1610",
          900: "#1e1610",
          800: "#2a1f17",
          700: "#3d2e21",
          600: "#5a4a38",
          500: "#7a6a58",
          400: "#9a8878",
          300: "#b8a897",
          200: "rgba(180,140,100,0.22)",
          100: "rgba(180,140,100,0.11)",
          50: "#f7f3ee",
        },
        // Mick brand magenta — primary identity
        brand: {
          50: "#f7f0f6",
          100: "#eedfeb",
          200: "#d4a0cc",
          300: "#c88fbf",
          400: "#be7db2",
          500: "#B766AD",
          600: "#a152a0",
          700: "#8a4585",
          800: "#5c2456",
          900: "#3a1a36",
        },
        // Module accent hues — five distinguishable but harmonious
        accent: {
          green: "#4a8c5c",
          blue: "#3a6eaa",
          orange: "#c07830",
          magenta: "#B766AD",
          violet: "#7a6eb8",
          teal: "#3d8a8a",
        },
        // Semantic status colors tuned to warm palette
        status: {
          pending: "#c08030",
          progress: "#3a6eaa",
          done: "#4a8c5c",
          high: "#c84a3a",
          med: "#c08030",
          low: "#9a8878",
        },
      },
      boxShadow: {
        card: "0 1px 6px rgba(60,40,20,0.04)",
        elev: "0 3px 14px rgba(60,40,20,0.08)",
        pop: "0 14px 40px -10px rgba(60,40,20,0.18), 0 4px 10px -2px rgba(60,40,20,0.08)",
        glow: "0 0 0 4px rgba(183,102,173,0.12)",
      },
      borderRadius: {
        xl: "0.875rem",
        "2xl": "1rem",
      },
      fontSize: {
        "2xs": ["0.6875rem", { lineHeight: "1rem" }],
      },
      letterSpacing: {
        tightest: "-0.04em",
        wider2: "0.15em",
      },
      keyframes: {
        fadeUp: {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        pulseDot: {
          "0%, 100%": { opacity: "0.4" },
          "50%": { opacity: "1" },
        },
      },
      animation: {
        fadeUp: "fadeUp 0.45s ease-out",
        pulseDot: "pulseDot 1.6s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
