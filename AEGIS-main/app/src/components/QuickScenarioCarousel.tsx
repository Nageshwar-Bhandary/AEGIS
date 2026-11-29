import React from "react";
import { View, Text, StyleSheet, ScrollView } from "react-native";
import {
  ShieldAlert,
  Package,
  Radio,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  Zap,
} from "lucide-react-native";
import { AnimatedPressable } from "./AnimatedPressable";

export interface DemoScenario {
  id: string;
  title: string;
  subtitle: string;
  caller: string;
  transcript: string;
  riskType: "CRITICAL" | "HIGH" | "SAFE";
  badgeText: string;
  icon: any;
  durationStr: string;
}

export const DEMO_SCENARIOS: DemoScenario[] = [
  {
    id: "scen_cbi",
    title: "CBI Digital Arrest",
    subtitle: "Fake Supreme Court warrant & room lock demand",
    caller: "CBI_HQ_CyberCrime_Cell.m4a",
    transcript:
      "Main CBI Officer AK Sharma bol raha hoon Crime Branch headquarters se. Aapke naam par registered account se 4.2 crore ki money laundering hui hai. Supreme Court ne non-bailable arrest warrant issue kiya hai. Turant room lock karke akele baithiye, camera on rakhiye aur funds ko RBI verification account me transfer kijiye.",
    riskType: "CRITICAL",
    badgeText: "96% EXTORTION",
    icon: ShieldAlert,
    durationStr: "0:48",
  },
  {
    id: "scen_customs",
    title: "Customs Drug Parcel",
    subtitle: "Mumbai airport contraband extortion",
    caller: "Mumbai_Customs_Narcotics_Notice.wav",
    transcript:
      "This is Mumbai International Airport Customs Narcotics Department. A parcel shipped via FedEx to Taiwan under your passport has been intercepted with 140 grams of MDMA contraband. An official FIR has been registered. You must pay statutory clearance bail bond within 1 hour or local police will raid your premises.",
    riskType: "CRITICAL",
    badgeText: "88% HIGH RISK",
    icon: Package,
    durationStr: "0:36",
  },
  {
    id: "scen_trai",
    title: "TRAI SIM Blackout",
    subtitle: "2-hour disconnection & Aadhaar fraud threat",
    caller: "TRAI_Regulatory_Notice_9811.m4a",
    transcript:
      "Telecom Regulatory Authority of India TRAI emergency notice. Your mobile connection will be disconnected within two hours due to 18 criminal cyber complaints lodged against your Aadhaar card. Press 9 immediately to speak with our verification desk or face immediate arrest.",
    riskType: "HIGH",
    badgeText: "78% ELEVATED",
    icon: Radio,
    durationStr: "0:25",
  },
  {
    id: "scen_bank",
    title: "Legitimate Bank Alert",
    subtitle: "Authentic automated card purchase notification",
    caller: "HDFC_Bank_Debit_Notification.wav",
    transcript:
      "Dear Customer, this is an automated security notification from your bank. A payment of INR 450 was made at Starbucks using your debit card. If this transaction was done by you, no action is needed. Never share your OTP or UPI PIN with anyone.",
    riskType: "SAFE",
    badgeText: "12% VERIFIED SAFE",
    icon: CheckCircle2,
    durationStr: "0:22",
  },
];

interface QuickScenarioCarouselProps {
  onSelectScenario: (scenario: DemoScenario) => void;
}

export const QuickScenarioCarousel: React.FC<QuickScenarioCarouselProps> = ({
  onSelectScenario,
}) => {
  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <View style={styles.headerTitleGroup}>
          <Zap size={14} color="#2563EB" />
          <Text style={styles.headerTitle}>QUICK FORENSIC TEST SCENARIOS</Text>
        </View>
        <Text style={styles.headerHint}>Tap to simulate live call</Text>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollTrack}
      >
        {DEMO_SCENARIOS.map((scen) => {
          const Icon = scen.icon;
          const isCritical = scen.riskType === "CRITICAL";
          const isHigh = scen.riskType === "HIGH";
          const isSafe = scen.riskType === "SAFE";

          const cardBorder = isSafe ? "#A7F3D0" : isCritical ? "#FECACA" : "#FDE68A";
          const badgeBg = isSafe ? "#ECFDF5" : isCritical ? "#FEE2E2" : "#FEF3C7";
          const badgeColor = isSafe ? "#059669" : isCritical ? "#DC2626" : "#D97706";

          return (
            <AnimatedPressable
              key={scen.id}
              style={[styles.scenarioCard, { borderColor: cardBorder }]}
              onPress={() => onSelectScenario(scen)}
            >
              <View style={styles.cardTop}>
                <View style={[styles.iconWrap, { backgroundColor: badgeBg }]}>
                  <Icon size={18} color={badgeColor} />
                </View>
                <View style={[styles.badgePill, { backgroundColor: badgeBg }]}>
                  <Text style={[styles.badgeText, { color: badgeColor }]}>
                    {scen.badgeText}
                  </Text>
                </View>
              </View>

              <Text style={styles.scenTitle}>{scen.title}</Text>
              <Text style={styles.scenSub} numberOfLines={2}>
                {scen.subtitle}
              </Text>

              <View style={styles.cardFooter}>
                <Text style={styles.durationTag}>Audio: {scen.durationStr}</Text>
                <View style={styles.testBtnRow}>
                  <Text style={styles.testBtnText}>TEST</Text>
                  <ArrowRight size={12} color="#2563EB" />
                </View>
              </View>
            </AnimatedPressable>
          );
        })}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 10,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 4,
    marginBottom: 10,
  },
  headerTitleGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  headerTitle: {
    fontSize: 11,
    fontWeight: "800",
    color: "#0F172A",
    letterSpacing: 0.8,
  },
  headerHint: {
    fontSize: 10,
    fontWeight: "600",
    color: "#64748B",
  },
  scrollTrack: {
    paddingRight: 16,
    gap: 12,
  },
  scenarioCard: {
    width: 220,
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 14,
    borderWidth: 1.5,
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  cardTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  iconWrap: {
    width: 32,
    height: 32,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  badgePill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  badgeText: {
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 0.4,
  },
  scenTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0F172A",
    marginBottom: 4,
  },
  scenSub: {
    fontSize: 11,
    color: "#64748B",
    lineHeight: 15,
    marginBottom: 12,
    height: 30,
  },
  cardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
    paddingTop: 8,
  },
  durationTag: {
    fontSize: 10,
    color: "#94A3B8",
    fontWeight: "600",
  },
  testBtnRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  testBtnText: {
    fontSize: 11,
    fontWeight: "800",
    color: "#2563EB",
  },
});
