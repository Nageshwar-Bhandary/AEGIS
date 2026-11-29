import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Linking,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  PhoneCall,
  ShieldAlert,
  Globe,
  ChevronLeft,
  Clock,
  FileCheck,
  CreditCard,
} from "lucide-react-native";
import { AnimatedPressable } from "../components/AnimatedPressable";
import { BentoCard } from "../components/BentoCard";

export const EmergencyScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const handleDial1930 = () => {
    Linking.openURL("tel:1930").catch(() => {
      Alert.alert("Dial 1930", "Please dial 1930 directly on your phone keypad.");
    });
  };

  const handleOpenPortal = () => {
    Linking.openURL("https://cybercrime.gov.in").catch(() => {
      Alert.alert("Portal", "Visit https://cybercrime.gov.in in your browser.");
    });
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        {/* Top Header */}
        <View style={styles.header}>
          <AnimatedPressable
            style={styles.backBtn}
            onPress={() => navigation.goBack()}
          >
            <ChevronLeft size={20} color="#0F172A" />
            <Text style={styles.backBtnText}>BACK</Text>
          </AnimatedPressable>
          <Text style={styles.headerTitle}>CYBER EMERGENCY</Text>
        </View>

        {/* Hero Emergency Dial Bento Card */}
        <BentoCard variant="crimson" style={styles.emergencyHero}>
          <View style={styles.sirenWrap}>
            <ShieldAlert size={36} color="#DC2626" />
          </View>
          <Text style={styles.emergencyPre}>GOVERNMENT OF INDIA 24x7</Text>
          <Text style={styles.emergencyTitle}>National Cyber Helpline 1930</Text>
          <Text style={styles.emergencySub}>
            Immediate response unit for financial cyber fraud, extortion threats, and
            unlawful digital arrest scams.
          </Text>

          <AnimatedPressable
            style={styles.heroDialBtn}
            onPress={handleDial1930}
          >
            <PhoneCall size={20} color="#FFFFFF" />
            <Text style={styles.heroDialBtnText}>CALL 1930 RIGHT NOW</Text>
          </AnimatedPressable>
        </BentoCard>

        {/* Golden Hour Information Section */}
        <Text style={styles.sectionHeader}>WHAT HAPPENS WHEN YOU CALL 1930?</Text>

        <BentoCard style={styles.infoCard}>
          <View style={styles.infoRow}>
            <View style={styles.infoIconWrap}>
              <Clock size={18} color="#059669" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.stepTitle}>1. Golden Hour Account Freezing</Text>
              <Text style={styles.stepDesc}>
                If funds were transferred recently, 1930 cyber officers can trigger
                an instant emergency lien/freeze on the scammer's beneficiary bank
                account across partner banks before cash withdrawal.
              </Text>
            </View>
          </View>
        </BentoCard>

        <BentoCard style={styles.infoCard}>
          <View style={styles.infoRow}>
            <View style={styles.infoIconWrap}>
              <FileCheck size={18} color="#2563EB" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.stepTitle}>2. Formal NCRP Acknowledgment</Text>
              <Text style={styles.stepDesc}>
                Your complaint is registered with a national FIR acknowledgment
                number on the National Cyber Crime Reporting Portal (NCRP) for state
                cyber cell action.
              </Text>
            </View>
          </View>
        </BentoCard>

        <BentoCard style={styles.infoCard}>
          <View style={styles.infoRow}>
            <View style={styles.infoIconWrap}>
              <CreditCard size={18} color="#D97706" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.stepTitle}>3. Keep This Data Ready</Text>
              <Text style={styles.stepDesc}>
                • Caller phone number or Skype/WhatsApp ID{"\n"}
                • UPI / UTR transaction reference number & amount{"\n"}
                • Recipient account or VPA address{"\n"}
                • Exported AEGIS forensic evidence dossier
              </Text>
            </View>
          </View>
        </BentoCard>

        {/* Official Portal Button */}
        <AnimatedPressable
          style={styles.portalBtn}
          onPress={handleOpenPortal}
        >
          <Globe size={18} color="#0F172A" />
          <Text style={styles.portalBtnText}>VISIT CYBERCRIME.GOV.IN</Text>
        </AnimatedPressable>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  container: {
    padding: 16,
    paddingBottom: 40,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  backBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
    marginRight: 12,
  },
  backBtnText: {
    fontSize: 12,
    fontWeight: "800",
    color: "#0F172A",
  },
  headerTitle: {
    fontSize: 14,
    fontWeight: "900",
    color: "#0F172A",
    letterSpacing: 0.8,
  },
  emergencyHero: {
    padding: 22,
    alignItems: "center",
    marginBottom: 20,
  },
  sirenWrap: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: "#FEE2E2",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  emergencyPre: {
    fontSize: 10,
    fontWeight: "800",
    color: "#DC2626",
    letterSpacing: 1,
    marginBottom: 4,
  },
  emergencyTitle: {
    fontSize: 20,
    fontWeight: "900",
    color: "#0F172A",
    textAlign: "center",
    marginBottom: 6,
  },
  emergencySub: {
    fontSize: 12,
    color: "#475569",
    textAlign: "center",
    lineHeight: 18,
    marginBottom: 20,
    paddingHorizontal: 8,
    fontWeight: "500",
  },
  heroDialBtn: {
    flexDirection: "row",
    backgroundColor: "#DC2626",
    paddingVertical: 15,
    paddingHorizontal: 24,
    borderRadius: 24,
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    shadowColor: "#DC2626",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 6,
  },
  heroDialBtnText: {
    color: "#FFFFFF",
    fontWeight: "900",
    fontSize: 14,
    letterSpacing: 0.8,
  },
  sectionHeader: {
    fontSize: 11,
    fontWeight: "800",
    color: "#0F172A",
    letterSpacing: 0.8,
    marginBottom: 12,
  },
  infoCard: {
    padding: 16,
    marginBottom: 10,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
  },
  infoIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "#F1F5F9",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 2,
  },
  stepTitle: {
    fontSize: 13,
    fontWeight: "800",
    color: "#0F172A",
    marginBottom: 4,
  },
  stepDesc: {
    fontSize: 12,
    color: "#475569",
    lineHeight: 18,
    fontWeight: "500",
  },
  portalBtn: {
    flexDirection: "row",
    backgroundColor: "#FFFFFF",
    paddingVertical: 14,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderWidth: 1,
    borderColor: "#CBD5E1",
    marginTop: 12,
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  portalBtnText: {
    color: "#0F172A",
    fontWeight: "800",
    fontSize: 13,
    letterSpacing: 0.4,
  },
});
