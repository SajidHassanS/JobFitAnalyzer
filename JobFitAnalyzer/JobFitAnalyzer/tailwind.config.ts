import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-sans)", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "sans-serif"],
      },
      colors: {
        primary:            "#90B200",
        "primary-foreground": "#ffffff",
        "primary-light":    "#f5f8ed",
        "primary-border":   "#edf0e8",
        "accent-green":     "#a4ca01",
        "dark-green":       "#2f3a0f",
        lime:               "#d0e770",
        dark:               "#1f2740",
        muted:              "#6b7280",
        "muted-light":      "#9ca3af",
        surface:            "#fafbf7",
        "surface-soft":     "#f8f8fa",
        "border-soft":      "#edf0e8",
        "border-alt":       "#e5e7d8",
        card:               "#fbfcef",
        secondary:          "#edf2d2",
      },
      borderRadius: {
        card: "16px",
        btn:  "12px",
        pill: "9999px",
      },
      boxShadow: {
        card: "0 4px 20px rgba(31,39,64,0.07)",
        popover: "0 12px 40px rgba(0,0,0,0.12)",
      },
    },
  },
  plugins: [],
};

export default config;
