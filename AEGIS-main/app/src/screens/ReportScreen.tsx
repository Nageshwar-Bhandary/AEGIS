import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  StatusBar,
  Linking,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  ChevronLeft,
  Lock,
  PhoneCall,
  FileDown,
  Calendar,
  Radio,
  PhoneIncoming,
  AlertOctagon,
  Scale,
  CheckCircle2,
} from "lucide-react-native";
import { ThreatGauge } from "../components/ThreatGauge";
import { SignalCard } from "../components/SignalCard";
import { RecommendationList } from "../components/RecommendationList";
import { BentoCard } from "../components/BentoCard";
import { AnimatedPressable } from "../components/AnimatedPressable";
import { CoercionThreatMatrix } from "../components/CoercionThreatMatrix";
import { SeniorSafetyBanner } from "../components/SeniorSafetyBanner";
import { CounterfactualCard } from "../components/CounterfactualCard";
import { getMockHighRiskReport } from "../services/reasoningEngine";
import { CallAnalysisReport, LanguageMode, SignalReasoning } from "../types";

import { exportReportToPdf } from "../services/pdfExportService";

interface ReportScreenProps {
  navigation: any;
  route: any;
}

export const ReportScreen: React.FC<ReportScreenProps> = ({ navigation, route }) => {
  const [lang, setLang] = useState<LanguageMode>("hinglish");
  const report: CallAnalysisReport = route?.params?.report || getMockHighRiskReport();

  const handleExportPDF = async () => {
    await exportReportToPdf(report);
  };

  const handleDial1930 = () => {
    Linking.openURL("tel:1930").catch(() => {
      Alert.alert("Emergency 1930", "Dial 1930 directly from your phone keypad.");
    });
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      {/* Top Navigation Bar */}
      <View style={styles.topHeader}>
        <AnimatedPressable
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <ChevronLeft size={20} color="#0F172A" />
          <Text style={styles.backButtonText}>BACK</Text>
        </AnimatedPressable>

        <Text style={styles.headerTitle}>FORENSIC DOSSIER</Text>

        <View style={styles.dpdpBadge}>
          <Lock size={11} color="#059669" />
          <Text style={styles.dpdpBadgeText}>DPDP SECURE</Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        {/* Google Pay-style Sliding Segmented Language Selector */}
        <View style={styles.langSelectorWrap}>
          <Text style={styles.langLabel}>LANGUAGE</Text>
          <View style={styles.langSegmentTrack}>
            <AnimatedPressable
              style={[
                styles.langSegmentBtn,
                lang === "en" && styles.langSegmentBtnActive,
              ]}
              onPress={() => setLang("en")}
            >
              <Text
                style={[
                  styles.langSegmentText,
                  lang === "en" && styles.langSegmentTextActive,
                ]}
              >
                English
              </Text>
            </AnimatedPressable>

            <AnimatedPressable
              style={[
                styles.langSegmentBtn,
                lang === "hinglish" && styles.langSegmentBtnActive,
              ]}
              onPress={() => setLang("hinglish")}
            >
              <Text
                style={[
                  styles.langSegmentText,
                  lang === "hinglish" && styles.langSegmentTextActive,
                ]}
              >
                Hinglish
              </Text>
            </AnimatedPressable>

            <AnimatedPressable
              style={[
                styles.langSegmentBtn,
                lang === "hi" && styles.langSegmentBtnActive,
              ]}
              onPress={() => setLang("hi")}
            >
              <Text
                style={[
                  styles.langSegmentText,
                  lang === "hi" && styles.langSegmentTextActive,
                ]}
              >
                हिंदी
              </Text>
            </AnimatedPressable>
          </View>
        </View>

        {/* Elder-Friendly Immediate Safety & Reassurance Banner */}
        <SeniorSafetyBanner
          threatLevel={report.threatLevel}
          score={report.overallScore}
          currentLang={lang}
          onCall1930={handleDial1930}
        />

        {/* Metadata Bento Tile */}
        <BentoCard style={styles.metaCard}>
          <View style={styles.metaRow}>
            <View style={styles.metaItem}>
              <View style={styles.metaIconWrap}>
                <PhoneIncoming size={13} color="#64748B" />
              </View>
              <View>
                <Text style={styles.metaLabel}>CALLER IDENTIFIER</Text>
                <Text style={styles.metaVal}>{report.callerName}</Text>
                <Text style={styles.metaSubVal}>{report.phoneNumber}</Text>
              </View>
            </View>

            <View style={styles.metaItem}>
              <View style={styles.metaIconWrap}>
                <Calendar size={13} color="#64748B" />
              </View>
              <View>
                <Text style={styles.metaLabel}>TIMESTAMP</Text>
                <Text style={styles.metaVal}>{report.callDate}</Text>
                <Text style={styles.metaSubVal}>{report.duration}</Text>
              </View>
            </View>
          </View>

          <View style={styles.metaDivider} />

          <View style={styles.metaRow}>
            <View style={styles.metaItem}>
              <View style={styles.metaIconWrap}>
                <Radio size={13} color="#64748B" />
              </View>
              <View>
                <Text style={styles.metaLabel}>ROUTING ORIGIN</Text>
                <Text style={styles.metaVal}>{report.carrierInfo}</Text>
              </View>
            </View>
            <View style={styles.metaItem}>
              <View style={styles.metaIconWrap}>
                <Scale size={13} color="#64748B" />
              </View>
              <View>
                <Text style={styles.metaLabel}>LEGAL STATUS</Text>
                <Text
                  style={[
                    styles.metaVal,
                    {
                      color:
                        report.threatLevel === "SAFE"
                          ? "#059669"
                          : report.threatLevel === "SUSPICIOUS"
                          ? "#D97706"
                          : "#DC2626",
                    },
                  ]}
                >
                  {report.threatLevel === "SAFE"
                    ? "Verified Legitimate"
                    : report.threatLevel === "SUSPICIOUS"
                    ? "Under Forensic Review"
                    : "Unlawful Impersonation"}
                </Text>
              </View>
            </View>
          </View>
        </BentoCard>

        {/* SVG Animated Threat Gauge */}
        <BentoCard
          variant={
            report.threatLevel === "SAFE"
              ? "emerald"
              : report.threatLevel === "SUSPICIOUS"
              ? "amber"
              : "crimson"
          }
          style={styles.gaugeCard}
        >
          <ThreatGauge
            score={report.overallScore}
            nlpWeightScore={report.nlpScore}
            voiceWeightScore={report.voiceScore}
          />
        </BentoCard>

        {/* 5-POINT COERCION THREAT MATRIX */}
        <CoercionThreatMatrix
          signals={report.signals}
          overallScore={report.overallScore}
          currentLang={lang}
        />

        {/* Level 2 & 3: Counterfactual XAI & Qwen SLM Guidance */}
        {report.counterfactual && (
          <CounterfactualCard
            counterfactual={report.counterfactual}
            generativeGuidance={report.generativeGuidance}
            currentLang={lang}
          />
        )}

        {/* Statutory Warning Bento Banner */}
        <BentoCard
          variant={report.threatLevel === "SAFE" ? "emerald" : "amber"}
          style={styles.statutoryBox}
        >
          <View style={styles.statutoryHeader}>
            {report.threatLevel === "SAFE" ? (
              <CheckCircle2 size={16} color="#059669" />
            ) : (
              <AlertOctagon size={16} color="#D97706" />
            )}
            <Text
              style={[
                styles.statutoryTitle,
                report.threatLevel === "SAFE" && { color: "#059669" },
              ]}
            >
              {report.threatLevel === "SAFE"
                ? "FORENSIC VERIFICATION NOTICE"
                : "STATUTORY CITIZEN ADVISORY"}
            </Text>
          </View>
          <Text style={styles.statutoryText}>
            {typeof report.statutoryWarning === "string"
              ? report.statutoryWarning
              : (report.statutoryWarning as any)?.[lang] ||
                (report.statutoryWarning as any)?.hinglish ||
                (report.statutoryWarning as any)?.text ||
                (report.statutoryWarning as any)?.en ||
                "Audio verified without digital arrest or deepfake threats."}
          </Text>
        </BentoCard>

        {/* Section: Flagged Evidence */}
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>
            FLAGGED EVIDENCE & FORENSIC PROOF
          </Text>
          <Text style={styles.sectionSub}>
            Tap to inspect courtroom-grade reasoning and legal falsehoods
          </Text>
        </View>

        {/* Dynamic Evidence Cards */}
        {report.signals.map((sig: SignalReasoning) => (
          <SignalCard key={sig.id} signal={sig} currentLang={lang} />
        ))}

        {/* Recommendations Action Plan */}
        <RecommendationList
          recommendations={report.recommendations}
          currentLang={lang}
          onCallHelpline={handleDial1930}
        />

        <View style={{ height: 180 }} />
      </ScrollView>

      {/* Floating Glassmorphism Action Dock */}
      <View style={styles.floatingDock}>
        {report.threatLevel === "SAFE" ? (
          <View style={[styles.primaryActionBtn, { backgroundColor: "#059669" }]}>
            <CheckCircle2 size={18} color="#FFFFFF" />
            <Text style={styles.primaryActionText}>AUDIO VERIFIED SAFE</Text>
          </View>
        ) : (
          <AnimatedPressable
            style={styles.primaryActionBtn}
            onPress={handleDial1930}
          >
            <PhoneCall size={18} color="#FFFFFF" />
            <Text style={styles.primaryActionText}>REPORT TO 1930 (CYBERCRIME)</Text>
          </AnimatedPressable>
        )}

        <AnimatedPressable
          style={styles.secondaryActionBtn}
          onPress={handleExportPDF}
        >
          <FileDown size={16} color="#0F172A" />
          <Text style={styles.secondaryActionText}>DOWNLOAD EVIDENCE DOSSIER (PDF)</Text>
        </AnimatedPressable>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  topHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
    backgroundColor: "#FFFFFF",
  },
  backButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
    paddingVertical: 4,
  },
  backButtonText: {
    fontSize: 12,
    fontWeight: "800",
    color: "#0F172A",
    letterSpacing: 0.5,
  },
  headerTitle: {
    fontSize: 13,
    fontWeight: "900",
    color: "#0F172A",
    letterSpacing: 1,
  },
  dpdpBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#ECFDF5",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 4,
    borderWidth: 1,
    borderColor: "#A7F3D0",
  },
  dpdpBadgeText: {
    fontSize: 10,
    fontWeight: "800",
    color: "#059669",
  },
  container: {
    padding: 16,
  },
  langSelectorWrap: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  langLabel: {
    fontSize: 10,
    fontWeight: "800",
    color: "#64748B",
    letterSpacing: 0.8,
  },
  langSegmentTrack: {
    flexDirection: "row",
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 3,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    gap: 2,
  },
  langSegmentBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  langSegmentBtnActive: {
    backgroundColor: "#0F172A",
  },
  langSegmentText: {
    fontSize: 11,
    fontWeight: "600",
    color: "#64748B",
  },
  langSegmentTextActive: {
    color: "#FFFFFF",
    fontWeight: "800",
  },
  metaCard: {
    padding: 16,
    marginBottom: 14,
  },
  metaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    flex: 1,
  },
  metaIconWrap: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: "#F1F5F9",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 2,
  },
  metaLabel: {
    fontSize: 9,
    fontWeight: "800",
    color: "#64748B",
    letterSpacing: 0.5,
  },
  metaVal: {
    fontSize: 12,
    fontWeight: "800",
    color: "#0F172A",
    marginTop: 1,
  },
  metaSubVal: {
    fontSize: 11,
    color: "#64748B",
    fontWeight: "500",
  },
  metaDivider: {
    height: 1,
    backgroundColor: "#F1F5F9",
    marginVertical: 12,
  },
  gaugeCard: {
    padding: 16,
    marginBottom: 14,
  },
  statutoryBox: {
    padding: 16,
    marginBottom: 16,
  },
  statutoryHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 6,
  },
  statutoryTitle: {
    fontSize: 10,
    fontWeight: "800",
    color: "#D97706",
    letterSpacing: 0.8,
  },
  statutoryText: {
    fontSize: 12,
    color: "#475569",
    lineHeight: 18,
    fontWeight: "500",
  },
  sectionHeaderRow: {
    marginBottom: 10,
    marginTop: 6,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: "900",
    color: "#0F172A",
    letterSpacing: 0.5,
  },
  sectionSub: {
    fontSize: 11,
    color: "#64748B",
    marginTop: 2,
    fontWeight: "500",
  },
  floatingDock: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 24,
    borderTopWidth: 1,
    borderTopColor: "#E2E8F0",
    gap: 8,
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 10,
  },
  primaryActionBtn: {
    flexDirection: "row",
    backgroundColor: "#DC2626",
    paddingVertical: 14,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    shadowColor: "#DC2626",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  primaryActionText: {
    color: "#FFFFFF",
    fontWeight: "900",
    fontSize: 13,
    letterSpacing: 0.8,
  },
  secondaryActionBtn: {
    flexDirection: "row",
    backgroundColor: "#FFFFFF",
    paddingVertical: 12,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderWidth: 1,
    borderColor: "#CBD5E1",
  },
  secondaryActionText: {
    color: "#0F172A",
    fontWeight: "800",
    fontSize: 12,
    letterSpacing: 0.4,
  },
});
