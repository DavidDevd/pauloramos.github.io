import type { Config } from "tailwindcss";

const channel = (name: string) => `rgb(var(--${name}) / <alpha-value>)`;

const config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: channel("bg"),
        surface: channel("surface"),
        raised: channel("raised"),
        line: {
          DEFAULT: channel("line"),
          strong: channel("line-strong"),
        },
        fg: channel("fg"),
        muted: channel("muted"),
        signal: {
          DEFAULT: channel("signal"),
          fg: channel("signal-fg"),
        },
        pulse: {
          DEFAULT: channel("pulse"),
          fg: channel("pulse-fg"),
        },
        glitch: channel("glitch"),
        ok: channel("ok"),
      },
      fontFamily: {
        sans: [
          "var(--font-inter-tight)",
          "ui-sans-serif",
          "system-ui",
          "sans-serif",
        ],
        script: ["var(--font-caveat-brush)", "cursive"],
        anton: ["var(--font-anton)", "Impact", "sans-serif"],
        mono: ["var(--font-plex-mono)", "ui-monospace", "monospace"],
      },
      borderRadius: {
        sm: "3px",
        DEFAULT: "6px",
        md: "10px",
        lg: "14px",
      },
      boxShadow: {
        "gp-card":
          "0 0 0 1px rgb(var(--line) / 0.85), 0 18px 40px -24px rgb(0 0 0 / 0.65)",
        "gp-hover":
          "0 5px 0 0 rgb(0 0 0 / 0.24), 0 12px 24px rgb(0 0 0 / 0.28)",
        "gp-signal": "0 3px 0 0 rgb(0 0 0 / 0.2), 0 8px 18px rgb(0 0 0 / 0.2)",
      },
      maxWidth: {
        prose: "68ch",
      },
    },
  },
  plugins: [],
} satisfies Config;

export default config;
