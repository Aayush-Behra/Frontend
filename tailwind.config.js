/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: "#0F172A", // near-black text
          soft: "#334155",
        },
        slate: {
          DEFAULT: "#64748B", // brief's slate gray accent
          50: "#F8FAFC", // brief's light slate
          100: "#F1F5F9",
          200: "#E2E8F0",
          300: "#CBD5E1",
          400: "#94A3B8",
          500: "#64748B",
          600: "#475569",
          700: "#334155",
        },
      },
      fontFamily: {
        // Serif for the writing canvas — a calm, book-like reading/writing
        // rhythm — paired with a neutral grotesque for UI chrome.
        serif: ["'Source Serif 4'", "Georgia", "serif"],
        sans: ["Inter", "system-ui", "sans-serif"],
      },
      boxShadow: {
        soft: "0 1px 2px 0 rgba(15, 23, 42, 0.04), 0 4px 16px -4px rgba(15, 23, 42, 0.06)",
        panel: "0 0 0 1px rgba(15, 23, 42, 0.04), 0 8px 30px -8px rgba(15, 23, 42, 0.10)",
      },
      borderRadius: {
        xl2: "1.25rem",
      },
      animation: {
        "fade-in": "fadeIn 0.35s ease-out",
        "slide-in": "slideIn 0.28s cubic-bezier(0.16, 1, 0.3, 1)",
        "pulse-soft": "pulseSoft 1.4s ease-in-out infinite",
      },
      keyframes: {
        fadeIn: { from: { opacity: 0 }, to: { opacity: 1 } },
        slideIn: {
          from: { opacity: 0, transform: "translateX(-8px)" },
          to: { opacity: 1, transform: "translateX(0)" },
        },
        pulseSoft: {
          "0%, 100%": { opacity: 0.35 },
          "50%": { opacity: 1 },
        },
      },
    },
  },
  plugins: [],
};
