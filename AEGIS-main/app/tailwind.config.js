/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./App.{js,jsx,ts,tsx}", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        guardian: {
          bg: "#F8FAFC",          // Clean porcelain white-slate
          surface: "#FFFFFF",     // Pure crisp white card
          card: "#FFFFFF",
          elevated: "#F1F5F9",    // Soft contrast tile
          border: "#E2E8F0",      // Subtle minimalist border
          borderGlow: "#CBD5E1",
          emerald: "#059669",     // Authoritative clean emerald
          emeraldLight: "#D1FAE5",// Soft mint chip fill
          crimson: "#DC2626",     // Sharp clean red
          crimsonLight: "#FEE2E2",// Soft rose alert fill
          amber: "#D97706",       // Warm amber warning
          amberLight: "#FEF3C7",  // Soft amber chip fill
          cyan: "#2563EB",        // Clean security blue
          textPrimary: "#0F172A", // Deep midnight slate text
          textSecondary: "#475569",// Crisp charcoal secondary
          textMuted: "#94A3B8",   // Soft tertiary
        }
      }
    },
  },
  plugins: [],
};
