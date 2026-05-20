import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "Geist", "SF Pro Display", "system-ui", "sans-serif"],
        display: ["Space Grotesk", "Satoshi", "Inter", "sans-serif"],
        mono: ["JetBrains Mono", "Menlo", "Monaco", "monospace"]
      },
      colors: {
        hv: {
          bg: "#060a14",
          panel: "rgba(16, 23, 40, 0.55)",
          panel2: "rgba(25, 34, 58, 0.45)",
          line: "#56d9ff",
          glow: "#5ee2ff",
          accent: "#8f7cff"
        }
      },
      boxShadow: {
        glow: "0 0 24px rgba(94, 226, 255, 0.25)",
        deep: "0 14px 60px rgba(0,0,0,0.45)",
        soft: "0 12px 36px rgba(7, 12, 24, 0.45)",
        neon: "0 0 0 1px rgba(110, 228, 255, 0.2), 0 0 32px rgba(110, 228, 255, 0.23)"
      },
      backdropBlur: {
        xs: "2px"
      },
      keyframes: {
        "pulse-slow": {
          "0%, 100%": { opacity: "0.55", transform: "scale(1)" },
          "50%": { opacity: "1", transform: "scale(1.03)" }
        },
        "float-slow": {
          "0%, 100%": { transform: "translate3d(0, 0, 0)" },
          "50%": { transform: "translate3d(0, -8px, 0)" }
        }
      },
      animation: {
        "pulse-slow": "pulse-slow 3.8s ease-in-out infinite",
        "float-slow": "float-slow 6s ease-in-out infinite"
      }
    }
  },
  plugins: []
} satisfies Config;
