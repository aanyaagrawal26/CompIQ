import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        canvas: "hsl(var(--canvas))",
        panel: "hsl(var(--panel))",
        elevated: "hsl(var(--elevated))",
        border: "hsl(var(--border))",
        hairline: "hsl(var(--hairline))",
        muted: "hsl(var(--muted))",
        subtle: "hsl(var(--subtle))",
        fg: "hsl(var(--fg))",
        "fg-muted": "hsl(var(--fg-muted))",
        "fg-subtle": "hsl(var(--fg-subtle))",
        accent: "hsl(var(--accent))",
        "accent-soft": "hsl(var(--accent-soft))",
        secondary: "hsl(var(--secondary))",
        danger: "hsl(var(--danger))",
        warn: "hsl(var(--warn))",
        success: "hsl(var(--success))",
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      fontSize: {
        "2xs": ["0.6875rem", { lineHeight: "1rem" }],
      },
      borderRadius: {
        xl: "0.875rem",
        "2xl": "1.125rem",
      },
      boxShadow: {
        panel: "0 1px 0 0 hsl(var(--hairline)) inset, 0 0 0 1px hsl(var(--border))",
        glow: "0 0 0 1px hsl(var(--accent) / 0.25), 0 8px 32px -8px hsl(var(--accent) / 0.25)",
      },
      keyframes: {
        in: { from: { opacity: "0", transform: "translateY(4px)" }, to: { opacity: "1", transform: "translateY(0)" } },
        shimmer: { "100%": { transform: "translateX(100%)" } },
      },
      animation: {
        in: "in 0.4s cubic-bezier(0.16, 1, 0.3, 1)",
        shimmer: "shimmer 1.4s infinite",
      },
    },
  },
  plugins: [],
};

export default config;
