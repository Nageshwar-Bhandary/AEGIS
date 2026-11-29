import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { CounterfactualExplanation, GenerativeGuidance, LanguageMode } from "../types";
import { ArrowDownRight, Sparkles, ShieldCheck, Scale, Cpu } from "lucide-react-native";

interface CounterfactualCardProps {
  counterfactual?: CounterfactualExplanation;
  generativeGuidance?: GenerativeGuidance;
  currentLang: LanguageMode;
}

export const CounterfactualCard: React.FC<CounterfactualCardProps> = ({
  counterfactual,
  generativeGuidance,
  currentLang,
}) => {
  if (!counterfactual && !generativeGuidance) return null;

  const explText = counterfactual?.explanation?.[currentLang] || counterfactual?.explanation?.en;
  const genHeadline = generativeGuidance?.headline?.[currentLang] || generativeGuidance?.headline?.en;
  const genParagraph = generativeGuidance?.paragraph?.[currentLang] || generativeGuidance?.paragraph?.en;

  return (
    <View style={styles.container}>
      {/* Level 2: Counterfactual XAI Card */}
      {counterfactual && counterfactual.deltaScore > 0 && (
        <View style={styles.card}>
          <View style={styles.headerRow}>
            <View style={styles.badgeWrap}>
              <Scale size={18} color="#60A5FA" />
              <Text style={styles.badgeText}>COUNTERFACTUAL XAI (WHY THIS WAS FLAGGED)</Text>
            </View>
            <View style={styles.deltaPill}>
              <ArrowDownRight size={14} color="#34D399" />
              <Text style={styles.deltaPillText}>-{counterfactual.deltaScore}% Risk Reduction</Text>
            </View>
          </View>

          {/* Score De-escalation Metric */}
          <View style={styles.metricRow}>
            <View style={styles.metricBox}>
              <Text style={styles.metricLabel}>Assessed Threat</Text>
              <Text style={[styles.metricVal, { color: "#EF4444" }]}>
                {counterfactual.baselineScore}%
              </Text>
            </View>

            <Text style={styles.metricArrow}>➔</Text>

            <View style={styles.metricBox}>
              <Text style={styles.metricLabel}>Without Coercion</Text>
              <Text style={[styles.metricVal, { color: "#10B981" }]}>
                {counterfactual.deescalatedScore}% (SAFE)
              </Text>
            </View>
          </View>

          {/* Primary Risk Aggressors */}
          <Text style={styles.aggressorsTitle}>Top Extortion Triggers Identified:</Text>
          <View style={styles.aggressorsList}>
            {counterfactual.primaryAggressors.map((item, idx) => (
              <View key={idx} style={styles.aggressorChip}>
                <View style={styles.aggressorDot} />
                <Text style={styles.aggressorText}>{item}</Text>
              </View>
            ))}
          </View>

          {/* Explanation Text */}
          <View style={styles.explBox}>
            <Text style={styles.explText}>{explText}</Text>
          </View>
        </View>
      )}

      {/* Level 3: Generative Guidance (Qwen SLM) */}
      {generativeGuidance && (
        <View style={[styles.card, styles.generativeCard]}>
          <View style={styles.headerRow}>
            <View style={styles.slmBadge}>
              <Cpu size={16} color="#C4B5FD" />
              <Text style={styles.slmBadgeText}>QWEN-2.5-0.5B ON-DEVICE REASONING</Text>
            </View>
            <View style={styles.offlinePill}>
              <ShieldCheck size={13} color="#DDD6FE" />
              <Text style={styles.offlinePillText}>100% Offline Edge</Text>
            </View>
          </View>

          <Text style={styles.genHeadline}>{genHeadline}</Text>
          <Text style={styles.genParagraph}>{genParagraph}</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 12,
    gap: 12,
  },
  card: {
    backgroundColor: "#1E293B",
    borderRadius: 18,
    padding: 16,
    borderWidth: 1.5,
    borderColor: "#334155",
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 3,
  },
  generativeCard: {
    backgroundColor: "#1E1B4B",
    borderColor: "#4338CA",
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  badgeWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flex: 1,
    marginRight: 6,
  },
  badgeText: {
    color: "#93C5FD",
    fontSize: 11.5,
    fontWeight: "800",
    letterSpacing: 0.5,
  },
  deltaPill: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#064E3B",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  deltaPillText: {
    color: "#34D399",
    fontSize: 11,
    fontWeight: "800",
  },
  metricRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    backgroundColor: "#0F172A",
    borderRadius: 14,
    padding: 12,
    marginBottom: 14,
  },
  metricBox: {
    alignItems: "center",
  },
  metricLabel: {
    color: "#94A3B8",
    fontSize: 11.5,
    fontWeight: "600",
    marginBottom: 2,
  },
  metricVal: {
    fontSize: 19,
    fontWeight: "900",
  },
  metricArrow: {
    color: "#64748B",
    fontSize: 18,
    fontWeight: "700",
  },
  aggressorsTitle: {
    color: "#CBD5E1",
    fontSize: 13,
    fontWeight: "700",
    marginBottom: 8,
  },
  aggressorsList: {
    gap: 6,
    marginBottom: 14,
  },
  aggressorChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  aggressorDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#EF4444",
  },
  aggressorText: {
    color: "#E2E8F0",
    fontSize: 13.5,
    fontWeight: "500",
  },
  explBox: {
    backgroundColor: "#0F172A",
    borderRadius: 12,
    padding: 14,
    borderLeftWidth: 4,
    borderLeftColor: "#3B82F6",
  },
  explText: {
    color: "#F1F5F9",
    fontSize: 14,
    lineHeight: 21,
    fontStyle: "italic",
    fontWeight: "500",
  },
  slmBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flex: 1,
  },
  slmBadgeText: {
    color: "#DDD6FE",
    fontSize: 11.5,
    fontWeight: "800",
    letterSpacing: 0.5,
  },
  offlinePill: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#312E81",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    gap: 4,
  },
  offlinePillText: {
    color: "#DDD6FE",
    fontSize: 10.5,
    fontWeight: "700",
  },
  genHeadline: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "800",
    marginBottom: 6,
    lineHeight: 22,
  },
  genParagraph: {
    color: "#E0E7FF",
    fontSize: 14,
    lineHeight: 22,
    fontWeight: "400",
  },
});
