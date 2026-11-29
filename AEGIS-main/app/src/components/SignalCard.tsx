import React, { useState } from "react";
import { View, Text, StyleSheet } from "react-native";
import Animated, {
  FadeIn,
  FadeOut,
  Layout,
} from "react-native-reanimated";
import {
  AlertCircle,
  Scale,
  ChevronDown,
  ChevronUp,
  FileText,
  ShieldAlert,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react-native";
import { SignalReasoning, LanguageMode } from "../types";
import { AnimatedPressable } from "./AnimatedPressable";

interface SignalCardProps {
  signal: SignalReasoning;
  currentLang: LanguageMode;
}

export const SignalCard: React.FC<SignalCardProps> = ({ signal, currentLang }) => {
  // Default to expanded so elders immediately see the comforting Legal Truth without hunting for toggles
  const [expanded, setExpanded] = useState(true);

  const isSafe = signal.severity === "LOW";
  const isMedium = signal.severity === "MEDIUM";

  const themeColor = isSafe ? "#059669" : isMedium ? "#D97706" : "#DC2626";
  const themeBg = isSafe ? "#D1FAE5" : isMedium ? "#FEF3C7" : "#FEE2E2";
  const badgeLabel = isSafe
    ? "VERIFIED SAFE SIGNAL"
    : isMedium
    ? "MODERATE SEVERITY PATTERN"
    : "HIGH SEVERITY PATTERN";

  return (
    <Animated.View layout={Layout.springify().damping(16)} style={styles.cardContainer}>
      <AnimatedPressable
        onPress={() => setExpanded(!expanded)}
        style={styles.cardPressable}
      >
        {/* Header Row */}
        <View style={styles.headerRow}>
          <View style={styles.badgeAndTitle}>
            <View style={[styles.iconCircle, { backgroundColor: themeBg }]}>
              {isSafe ? (
                <CheckCircle2 size={20} color="#059669" />
              ) : isMedium ? (
                <AlertTriangle size={20} color="#D97706" />
              ) : (
                <ShieldAlert size={20} color="#DC2626" />
              )}
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.flagName}>{signal.flagName}</Text>
              <Text style={[styles.severityBadge, { color: themeColor }]}>
                {badgeLabel}
              </Text>
            </View>
          </View>
          <View style={[styles.togglePill, isSafe && { backgroundColor: "#ECFDF5" }]}>
            <Text style={[styles.toggleText, isSafe && { color: "#059669" }]}>
              {expanded ? "Hide" : "Reasoning"}
            </Text>
            {expanded ? (
              <ChevronUp size={14} color={isSafe ? "#059669" : "#2563EB"} />
            ) : (
              <ChevronDown size={14} color={isSafe ? "#059669" : "#2563EB"} />
            )}
          </View>
        </View>

        {/* Quote excerpt */}
        <View style={[styles.quoteBox, { borderLeftColor: themeColor }]}>
          <View style={styles.quoteHeader}>
            <FileText size={14} color={themeColor} />
            <Text style={[styles.quoteLabel, { color: themeColor }]}>
              {isSafe ? "ANALYSIS EXTRACT / कॉल निष्कर्ष" : "EVIDENCE EXTRACT / कॉल सबूत"}
            </Text>
          </View>
          <Text style={styles.quoteText}>"{signal.detectedText}"</Text>
        </View>

        {/* Primary Explanation */}
        <View style={styles.explanationSection}>
          <View style={styles.sectionHeaderRow}>
            {isSafe ? (
              <CheckCircle2 size={15} color="#059669" />
            ) : (
              <AlertCircle size={15} color={themeColor} />
            )}
            <Text style={[styles.sectionHeader, { color: themeColor }]}>
              {isSafe ? "SAFETY ASSESSMENT / सुरक्षा विश्लेषण" : "WHAT WAS DETECTED / क्या डिटेक्ट हुआ"}
            </Text>
          </View>
          <Text style={styles.explanationText}>
            {signal.explanation[currentLang] || signal.explanation.en}
          </Text>
        </View>

        {/* Why Suspicious Section (Expanded) - Reassuring Legal Truth */}
        {expanded && (
          <Animated.View
            entering={FadeIn.duration(200)}
            exiting={FadeOut.duration(150)}
            style={[
              styles.suspiciousSection,
              isSafe ? styles.suspiciousSafeBox : styles.suspiciousAlertBox,
            ]}
          >
            <View style={styles.sectionHeaderRow}>
              <Scale size={15} color={isSafe ? "#059669" : "#B45309"} />
              <Text
                style={[
                  styles.suspiciousHeader,
                  isSafe && { color: "#059669" },
                ]}
              >
                {isSafe ? "LEGAL CONTEXT / कानूनी संदर्भ" : "LEGAL TRUTH / कानून की सच्चाई"}
              </Text>
            </View>
            <Text
              style={[
                styles.suspiciousText,
                isSafe && { color: "#065F46" },
              ]}
            >
              {signal.whySuspicious[currentLang] || signal.whySuspicious.en}
            </Text>
          </Animated.View>
        )}
      </AnimatedPressable>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: "#E2E8F0",
    marginBottom: 14,
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    overflow: "hidden",
  },
  cardPressable: {
    padding: 16,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  badgeAndTitle: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    gap: 12,
  },
  iconCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
  },
  flagName: {
    fontSize: 16,
    fontWeight: "800",
    color: "#0F172A",
    lineHeight: 21,
  },
  severityBadge: {
    fontSize: 11.5,
    fontWeight: "800",
    letterSpacing: 0.5,
    marginTop: 2,
  },
  togglePill: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#EFF6FF",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    gap: 4,
  },
  toggleText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#2563EB",
  },
  quoteBox: {
    backgroundColor: "#F8FAFC",
    padding: 14,
    borderRadius: 14,
    marginTop: 12,
    borderLeftWidth: 4,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  quoteHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 6,
  },
  quoteLabel: {
    fontSize: 11.5,
    fontWeight: "800",
    letterSpacing: 0.5,
  },
  quoteText: {
    fontSize: 14,
    color: "#0F172A",
    fontStyle: "italic",
    lineHeight: 21,
    fontWeight: "600",
  },
  explanationSection: {
    marginTop: 14,
  },
  sectionHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 5,
  },
  sectionHeader: {
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 0.5,
  },
  explanationText: {
    fontSize: 15,
    color: "#1E293B",
    lineHeight: 22,
    fontWeight: "500",
  },
  suspiciousSection: {
    marginTop: 14,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
  },
  suspiciousAlertBox: {
    backgroundColor: "#FFFBEB",
    borderColor: "#FDE68A",
  },
  suspiciousSafeBox: {
    backgroundColor: "#ECFDF5",
    borderColor: "#A7F3D0",
  },
  suspiciousHeader: {
    fontSize: 12,
    fontWeight: "800",
    color: "#B45309",
    letterSpacing: 0.5,
  },
  suspiciousText: {
    fontSize: 14.5,
    color: "#78350F",
    lineHeight: 21,
    fontWeight: "600",
    marginTop: 3,
  },
});
