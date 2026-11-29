import React from "react";
import { View, Text, StyleSheet, Linking, Alert } from "react-native";
import { PhoneCall, ShieldCheck, PhoneOff, AlertTriangle, Users } from "lucide-react-native";
import { ActionRecommendation, LanguageMode } from "../types";
import { AnimatedPressable } from "./AnimatedPressable";

interface RecommendationListProps {
  recommendations: ActionRecommendation[];
  currentLang: LanguageMode;
  onCallHelpline?: () => void;
}

export const RecommendationList: React.FC<RecommendationListProps> = ({
  recommendations,
  currentLang,
  onCallHelpline,
}) => {
  const handleDial1930 = () => {
    Linking.openURL("tel:1930").catch(() => {
      Alert.alert(
        "Emergency 1930",
        "Please dial 1930 directly on your phone keypad to reach the National Cybercrime Portal."
      );
    });
  };

  const getStepIcon = (actionType: string) => {
    switch (actionType) {
      case "CALL_1930":
        return <PhoneCall size={18} color="#DC2626" />;
      case "DISCONNECT_CALL":
        return <PhoneOff size={18} color="#0F172A" />;
      case "ALERT_FAMILY":
        return <Users size={18} color="#2563EB" />;
      default:
        return <ShieldCheck size={18} color="#059669" />;
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.headerTitle}>RECOMMENDED ACTION PLAN / अब क्या करें</Text>

      {recommendations.map((rec) => {
        const isEmergency = rec.actionType === "CALL_1930";
        return (
          <View
            key={rec.stepNumber}
            style={[styles.card, rec.primary && styles.primaryCard]}
          >
            <View style={styles.cardHeader}>
              <View style={[styles.stepBadge, rec.primary && styles.stepBadgePrimary]}>
                <Text
                  style={[
                    styles.stepNumber,
                    rec.primary && { color: "#DC2626" },
                  ]}
                >
                  {rec.stepNumber}
                </Text>
              </View>

              <View style={{ flex: 1 }}>
                <Text style={[styles.title, rec.primary && styles.primaryTitle]}>
                  {rec.title[currentLang] || rec.title.en}
                </Text>
              </View>

              <View style={styles.actionIconWrap}>
                {getStepIcon(rec.actionType)}
              </View>
            </View>

            <Text style={styles.description}>
              {rec.description[currentLang] || rec.description.en}
            </Text>

            {isEmergency && (
              <AnimatedPressable
                style={styles.dialButton}
                onPress={onCallHelpline || handleDial1930}
              >
                <PhoneCall size={18} color="#FFFFFF" />
                <Text style={styles.dialButtonText}>
                  DIAL NATIONAL CYBER HELPLINE 1930 (FREE)
                </Text>
              </AnimatedPressable>
            )}
          </View>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 14,
  },
  headerTitle: {
    fontSize: 13,
    fontWeight: "800",
    color: "#0F172A",
    letterSpacing: 0.8,
    marginBottom: 12,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: "#E2E8F0",
    padding: 16,
    marginBottom: 12,
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  primaryCard: {
    borderColor: "#FECACA",
    backgroundColor: "#FFFDFD",
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 8,
  },
  stepBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#F1F5F9",
    alignItems: "center",
    justifyContent: "center",
  },
  stepBadgePrimary: {
    backgroundColor: "#FEE2E2",
  },
  stepNumber: {
    color: "#0F172A",
    fontWeight: "900",
    fontSize: 14,
  },
  title: {
    fontSize: 15.5,
    fontWeight: "800",
    color: "#0F172A",
    lineHeight: 20,
  },
  primaryTitle: {
    color: "#DC2626",
  },
  actionIconWrap: {
    padding: 4,
  },
  description: {
    fontSize: 14,
    color: "#334155",
    lineHeight: 21,
    paddingLeft: 44,
    fontWeight: "500",
  },
  dialButton: {
    flexDirection: "row",
    backgroundColor: "#DC2626",
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 24,
    marginTop: 14,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    shadowColor: "#DC2626",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  dialButtonText: {
    color: "#FFFFFF",
    fontWeight: "900",
    fontSize: 13,
    letterSpacing: 0.5,
  },
});
