import React from "react";
import { View, Text, StyleSheet, Linking, Alert } from "react-native";
import { PhoneCall, ShieldCheck, CheckCircle2 } from "lucide-react-native";
import { LanguageMode } from "../types";
import { AnimatedPressable } from "./AnimatedPressable";

interface SeniorSafetyBannerProps {
  threatLevel: "SAFE" | "SUSPICIOUS" | "CRITICAL";
  score: number;
  currentLang: LanguageMode;
  onCall1930?: () => void;
}

export const SeniorSafetyBanner: React.FC<SeniorSafetyBannerProps> = ({
  threatLevel,
  score,
  currentLang,
  onCall1930,
}) => {
  const isSafe = threatLevel === "SAFE";

  const handleDial1930 = () => {
    if (onCall1930) {
      onCall1930();
      return;
    }
    Linking.openURL("tel:1930").catch(() => {
      Alert.alert(
        "Emergency 1930",
        "Please dial 1930 directly on your phone keypad to reach the National Cybercrime Portal."
      );
    });
  };

  if (isSafe) {
    return (
      <View style={styles.safeContainer}>
        <View style={styles.safeHeaderRow}>
          <View style={styles.safeIconCircle}>
            <CheckCircle2 size={24} color="#059669" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.safeTitle}>
              {currentLang === "hi"
                ? "यह कॉल सुरक्षित है — कोई खतरा नहीं"
                : currentLang === "hinglish"
                ? "Yeh Call Surakshit Hai — Koi Khatra Nahi"
                : "CALL VERIFIED SAFE — NO THREAT DETECTED"}
            </Text>
            <Text style={styles.safeSub}>
              {currentLang === "hi"
                ? "कॉल में किसी भी प्रकार की धोखाधड़ी, धमकी या फर्जी अरेस्ट नहीं पाया गया।"
                : currentLang === "hinglish"
                ? "Call me koi digital arrest, deepfake ya fraud ke lakshan nahi hain."
                : "Zero extortion, digital arrest intimidation, or synthesized deepfake patterns identified."}
            </Text>
          </View>
        </View>
      </View>
    );
  }

  // Critical / Suspicious Alert for Elders
  return (
    <View style={styles.alertContainer}>
      {/* Top Banner Header with Senior-Friendly Contrast */}
      <View style={styles.alertHeaderRow}>
        <View style={styles.stopIconWrap}>
          <Text style={styles.stopEmoji}>🛑</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.alertMainTitle}>
            {currentLang === "hi"
              ? "यह 100% फर्जी कॉल है — घबराएं नहीं!"
              : currentLang === "hinglish"
              ? "Yeh 100% Farzi Call Hai — Bilkul Na Daren!"
              : "100% FAKE SCAM CALL — DO NOT PANIC!"}
          </Text>
          <Text style={styles.alertSubTitle}>
            {currentLang === "hi"
              ? "असली पुलिस कभी भी वीडियो कॉल पर अरेस्ट नहीं करती और न ही पैसे मांगती है।"
              : currentLang === "hinglish"
              ? "Asli Police ya CBI kabhi video call par arrest nahi karti aur na hi paise mangti hai."
              : "Real police, CBI or Judges NEVER arrest citizens via video calls or demand money."}
          </Text>
        </View>
      </View>

      {/* 3 Step Large Senior Action Checklist */}
      <View style={styles.stepsBox}>
        {/* Step 1 */}
        <View style={styles.stepItem}>
          <View style={[styles.stepBadge, { backgroundColor: "#1E293B" }]}>
            <Text style={styles.stepBadgeText}>1</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.stepTitle}>
              {currentLang === "hi"
                ? "फोन तुरंत काट दें (डरें नहीं)"
                : currentLang === "hinglish"
                ? "Call turant kaat dein (darna band karein)"
                : "Disconnect the call immediately"}
            </Text>
            <Text style={styles.stepDetail}>
              {currentLang === "hi"
                ? "कॉलर को तुरंत ब्लॉक करें, वे सिर्फ डराकर पैसे ऐंठना चाहते हैं।"
                : currentLang === "hinglish"
                ? "Caller ko block kar dein. Unke paas koi arrest authority nahi hai."
                : "Hang up and block them. Scammers create fake urgency to scare you."}
            </Text>
          </View>
        </View>

        {/* Step 2 */}
        <View style={styles.stepItem}>
          <View style={[styles.stepBadge, { backgroundColor: "#DC2626" }]}>
            <Text style={styles.stepBadgeText}>2</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.stepTitle, { color: "#B91C1C" }]}>
              {currentLang === "hi"
                ? "एक भी रुपया या बैंक OTP न भेजें"
                : currentLang === "hinglish"
                ? "Ek bhi rupaya ya OTP kisi ko mat dein"
                : "Never send money or share bank OTP"}
            </Text>
            <Text style={styles.stepDetail}>
              {currentLang === "hi"
                ? "सरकार का कोई 'आरबीआई वेरिफिकेशन खाता' नहीं होता। भेजा गया पैसा कभी वापस नहीं आता।"
                : currentLang === "hinglish"
                ? "Koi 'RBI Secret Escrow' nahi hota. Paisa transfer mat kijiyega."
                : "There is no legal 'Secret Verification Account'. Demanded transfers are stolen."}
            </Text>
          </View>
        </View>

        {/* Step 3 */}
        <View style={styles.stepItem}>
          <View style={[styles.stepBadge, { backgroundColor: "#2563EB" }]}>
            <Text style={styles.stepBadgeText}>3</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.stepTitle}>
              {currentLang === "hi"
                ? "कमरे से बाहर आएं और परिवार को बताएं"
                : currentLang === "hinglish"
                ? "Akele mat rahiye — Parivar ya 1930 ko batayein"
                : "Break isolation — Talk to family or call 1930"}
            </Text>
            <Text style={styles.stepDetail}>
              {currentLang === "hi"
                ? "कमरे का दरवाजा खोलें, अपने बच्चों या किसी भरोसेमंद व्यक्ति को बात बताएं। आप अकेले नहीं हैं।"
                : currentLang === "hinglish"
                ? "Kamre se bahar niklein aur kisi apne ko batayein. Aap poori tarah surakshit hain."
                : "Unlock your door and inform family members or friends. You are completely safe."}
            </Text>
          </View>
        </View>
      </View>

      {/* Direct One-Tap 1930 Emergency Button */}
      <AnimatedPressable style={styles.quickDialBtn} onPress={handleDial1930}>
        <PhoneCall size={18} color="#FFFFFF" />
        <Text style={styles.quickDialText}>
          {currentLang === "hi"
            ? "हेल्पलाइन 1930 पर मुफ्त कॉल करें"
            : currentLang === "hinglish"
            ? "National Cyber Helpline 1930 par Call Karein"
            : "DIAL CYBERCRIME HELPLINE 1930 (TOLL-FREE)"}
        </Text>
      </AnimatedPressable>
    </View>
  );
};

const styles = StyleSheet.create({
  alertContainer: {
    backgroundColor: "#FEF2F2",
    borderRadius: 20,
    borderWidth: 2,
    borderColor: "#EF4444",
    padding: 16,
    marginVertical: 12,
    shadowColor: "#DC2626",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 10,
    elevation: 4,
  },
  alertHeaderRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    marginBottom: 14,
  },
  stopIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#FEE2E2",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#FCA5A5",
  },
  stopEmoji: {
    fontSize: 22,
  },
  alertMainTitle: {
    fontSize: 17,
    fontWeight: "900",
    color: "#991B1B",
    lineHeight: 22,
    letterSpacing: 0.2,
  },
  alertSubTitle: {
    fontSize: 13.5,
    fontWeight: "600",
    color: "#7F1D1D",
    marginTop: 4,
    lineHeight: 19,
  },
  stepsBox: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 14,
    gap: 12,
    borderWidth: 1,
    borderColor: "#FECACA",
  },
  stepItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
  },
  stepBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 2,
  },
  stepBadgeText: {
    color: "#FFFFFF",
    fontWeight: "900",
    fontSize: 14,
  },
  stepTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: "#0F172A",
    lineHeight: 20,
  },
  stepDetail: {
    fontSize: 13,
    color: "#475569",
    marginTop: 2,
    lineHeight: 18,
    fontWeight: "500",
  },
  quickDialBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#DC2626",
    paddingVertical: 14,
    borderRadius: 22,
    marginTop: 14,
    gap: 8,
    shadowColor: "#DC2626",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 3,
  },
  quickDialText: {
    color: "#FFFFFF",
    fontSize: 13.5,
    fontWeight: "900",
    letterSpacing: 0.4,
  },
  safeContainer: {
    backgroundColor: "#ECFDF5",
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: "#10B981",
    padding: 16,
    marginVertical: 12,
  },
  safeHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  safeIconCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#D1FAE5",
    alignItems: "center",
    justifyContent: "center",
  },
  safeTitle: {
    fontSize: 16,
    fontWeight: "900",
    color: "#065F46",
  },
  safeSub: {
    fontSize: 13,
    color: "#047857",
    marginTop: 3,
    lineHeight: 18,
    fontWeight: "500",
  },
});
