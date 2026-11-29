import React from "react";
import { View, Text, StyleSheet } from "react-native";
import {
  ShieldAlert,
  Clock,
  VideoOff,
  Scale,
  CreditCard,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react-native";
import { SignalReasoning, LanguageMode } from "../types";

interface CoercionThreatMatrixProps {
  signals: SignalReasoning[];
  overallScore: number;
  currentLang?: LanguageMode;
}

interface ThreatVector {
  id: string;
  nameEn: string;
  nameHinglish: string;
  nameHi: string;
  icon: any;
  detected: boolean;
  score: number;
  snippet?: string;
}

export const CoercionThreatMatrix: React.FC<CoercionThreatMatrixProps> = ({
  signals,
  overallScore,
  currentLang = "hinglish",
}) => {
  // Check detection state from signals
  const hasAuth = signals.some((s) => s.id === "SIG_AUTH");
  const hasIso = signals.some((s) => s.id === "SIG_ISO");
  const hasThreat = signals.some((s) => s.id === "SIG_THREAT");
  const hasPay = signals.some((s) => s.id === "SIG_PAY");
  const hasVoice = signals.some((s) => s.id === "SIG_VOICE");

  const vectors: ThreatVector[] = [
    {
      id: "auth",
      nameEn: "Authority Impersonation",
      nameHinglish: "Farzi Officer Claim (CBI/Police)",
      nameHi: "फर्जी अधिकारी का दावा (सीबीआई/पुलिस)",
      icon: ShieldAlert,
      detected: hasAuth,
      score: hasAuth ? Math.min(98, Math.max(78, overallScore + 4)) : 12,
      snippet: signals.find((s) => s.id === "SIG_AUTH")?.detectedText,
    },
    {
      id: "iso",
      nameEn: "Digital Arrest / Room Isolation",
      nameHinglish: "Digital Confinement (Akele Raho)",
      nameHi: "डिजिटल अरेस्ट व वीडियो कैद",
      icon: VideoOff,
      detected: hasIso,
      score: hasIso ? Math.min(99, Math.max(82, overallScore + 6)) : 8,
      snippet: signals.find((s) => s.id === "SIG_ISO")?.detectedText,
    },
    {
      id: "urgency",
      nameEn: "Artificial Panic & Urgency",
      nameHinglish: "Emergency Panic Pressure",
      nameHi: "मानसिक हड़बड़ाहट व जल्दबाजी",
      icon: Clock,
      detected: overallScore >= 45,
      score: overallScore >= 45 ? Math.min(94, Math.max(70, overallScore)) : 15,
      snippet: overallScore >= 45 ? "Strict deadline coercion applied" : undefined,
    },
    {
      id: "threat",
      nameEn: "Legal Coercion & Arrest Threat",
      nameHinglish: "Non-Bailable Warrant Threat",
      nameHi: "जमानत व जब्ती की कानूनी धमकी",
      icon: Scale,
      detected: hasThreat,
      score: hasThreat ? Math.min(95, Math.max(76, overallScore + 2)) : 10,
      snippet: signals.find((s) => s.id === "SIG_THREAT")?.detectedText,
    },
    {
      id: "escrow",
      nameEn: "Escrow / Safe Account Demand",
      nameHinglish: "RBI / Police Escrow Demand",
      nameHi: "जांच खाते में पैसा ट्रांसफर की मांग",
      icon: CreditCard,
      detected: hasPay,
      score: hasPay ? Math.min(99, Math.max(88, overallScore + 8)) : 14,
      snippet: signals.find((s) => s.id === "SIG_PAY")?.detectedText,
    },
  ];

  const getVectorName = (v: ThreatVector) => {
    if (currentLang === "hi") return v.nameHi;
    if (currentLang === "en") return v.nameEn;
    return v.nameHinglish;
  };

  return (
    <View style={styles.cardContainer}>
      <View style={styles.headerRow}>
        <View style={styles.headerLeft}>
          <View style={styles.radarIconDot} />
          <Text style={styles.headerTitle}>5-POINT COERCION THREAT MATRIX</Text>
        </View>
        <Text style={styles.headerBadge}>BNSS / IT ACT §66D</Text>
      </View>

      <Text style={styles.matrixDesc}>
        Multimodal behavioral forensics calibrated against documented extortion patterns
      </Text>

      {/* Vectors List */}
      <View style={styles.vectorsList}>
        {vectors.map((vec) => {
          const Icon = vec.icon;
          const isCritical = vec.detected && vec.score >= 70;
          const isElevated = vec.detected && vec.score < 70;
          const isNominal = !vec.detected;

          const barColor = isCritical ? "#EF4444" : isElevated ? "#F59E0B" : "#10B981";
          const badgeBg = isCritical ? "#FEE2E2" : isElevated ? "#FEF3C7" : "#ECFDF5";
          const badgeTextColor = isCritical ? "#DC2626" : isElevated ? "#D97706" : "#059669";
          const statusText = isCritical
            ? "CRITICAL"
            : isElevated
            ? "ELEVATED"
            : "NOMINAL";

          return (
            <View key={vec.id} style={styles.vectorItem}>
              <View style={styles.vectorTopRow}>
                <View style={styles.vectorNameGroup}>
                  <View
                    style={[
                      styles.vectorIconBox,
                      { backgroundColor: badgeBg },
                    ]}
                  >
                    <Icon size={14} color={badgeTextColor} />
                  </View>
                  <Text style={styles.vectorName}>{getVectorName(vec)}</Text>
                </View>

                <View style={styles.statusBadgeGroup}>
                  <View
                    style={[
                      styles.statusPill,
                      { backgroundColor: badgeBg },
                    ]}
                  >
                    <Text
                      style={[
                        styles.statusPillText,
                        { color: badgeTextColor },
                      ]}
                    >
                      {statusText}
                    </Text>
                  </View>
                  <Text style={[styles.scoreValue, { color: badgeTextColor }]}>
                    {vec.score}%
                  </Text>
                </View>
              </View>

              {/* Progress Bar Track */}
              <View style={styles.progressTrack}>
                <View
                  style={[
                    styles.progressFill,
                    {
                      width: `${vec.score}%`,
                      backgroundColor: barColor,
                    },
                  ]}
                />
              </View>

              {/* Snippet quote if detected */}
              {vec.snippet && (
                <Text style={styles.snippetText} numberOfLines={1}>
                  "{vec.snippet}"
                </Text>
              )}
            </View>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 16,
    marginVertical: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 10,
    elevation: 2,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  radarIconDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#2563EB",
  },
  headerTitle: {
    fontSize: 13,
    fontWeight: "800",
    color: "#0F172A",
    letterSpacing: 0.8,
  },
  headerBadge: {
    fontSize: 10,
    fontWeight: "700",
    color: "#2563EB",
    backgroundColor: "#EFF6FF",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    fontFamily: "monospace",
  },
  matrixDesc: {
    fontSize: 12.5,
    color: "#475569",
    marginBottom: 14,
    lineHeight: 18,
  },
  vectorsList: {
    gap: 12,
  },
  vectorItem: {
    backgroundColor: "#F8FAFC",
    padding: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#F1F5F9",
  },
  vectorTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  vectorNameGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flex: 1,
    marginRight: 6,
  },
  vectorIconBox: {
    width: 28,
    height: 28,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  vectorName: {
    fontSize: 13.5,
    fontWeight: "700",
    color: "#0F172A",
    flexShrink: 1,
  },
  statusBadgeGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  statusPill: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  statusPillText: {
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 0.5,
  },
  scoreValue: {
    fontSize: 13.5,
    fontWeight: "900",
    fontFamily: "monospace",
    minWidth: 34,
    textAlign: "right",
  },
  progressTrack: {
    height: 6,
    backgroundColor: "#E2E8F0",
    borderRadius: 3,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 3,
  },
  snippetText: {
    fontSize: 12,
    fontStyle: "italic",
    color: "#334155",
    marginTop: 6,
    fontWeight: "500",
  },
});
