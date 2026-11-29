import { Platform, TextStyle } from "react-native";

/**
 * AEGIS 100% Offline Typography Stack
 *
 * Utilizes hardware-accelerated, zero-network system typefaces pre-installed
 * on iOS and Android ROMs:
 * - iOS: San Francisco (SF Pro Display / Text)
 * - Android: Roboto & Noto Sans Devanagari (flawless Hindi & English rendering)
 * - Zero network calls, zero font flash, 100% offline flight-mode resilient.
 */
export const Font = {
  // Display & Headers: High-contrast, tight tracking, heavy geometry
  display: Platform.select({
    ios: "System",
    android: "sans-serif-medium",
    default: "sans-serif",
  }),

  // Body & UI: Balanced readability, anti-aliased legibility
  body: Platform.select({
    ios: "System",
    android: "sans-serif",
    default: "sans-serif",
  }),

  // Monospace: Cryptographic hashes, technical telemetry, forensic timestamps
  mono: Platform.select({
    ios: "Menlo",
    android: "monospace",
    default: "monospace",
  }),
};

export const Typography: Record<string, TextStyle> = {
  h1: {
    fontFamily: Font.display,
    fontSize: 26,
    fontWeight: "900",
    letterSpacing: -0.5,
    color: "#0F172A",
  },
  h2: {
    fontFamily: Font.display,
    fontSize: 20,
    fontWeight: "800",
    letterSpacing: -0.3,
    color: "#0F172A",
  },
  h3: {
    fontFamily: Font.display,
    fontSize: 16,
    fontWeight: "800",
    letterSpacing: -0.2,
    color: "#0F172A",
  },
  subtitle: {
    fontFamily: Font.body,
    fontSize: 12,
    fontWeight: "500",
    color: "#64748B",
    lineHeight: 18,
  },
  body: {
    fontFamily: Font.body,
    fontSize: 13,
    fontWeight: "500",
    color: "#334155",
    lineHeight: 19,
  },
  caption: {
    fontFamily: Font.body,
    fontSize: 11,
    fontWeight: "600",
    color: "#64748B",
  },
  pill: {
    fontFamily: Font.display,
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0.8,
  },
  hash: {
    fontFamily: Font.mono,
    fontSize: 10,
    fontWeight: "600",
    color: "#64748B",
  },
};
