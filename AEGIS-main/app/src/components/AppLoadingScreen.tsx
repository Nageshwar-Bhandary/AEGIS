import React, { useEffect } from "react";
import { View, Text, StyleSheet, Dimensions, Image } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  Easing,
  FadeOut,
} from "react-native-reanimated";
import { ShieldCheck, Cpu } from "lucide-react-native";

interface AppLoadingScreenProps {
  onLoaded: () => void;
}

const { width, height } = Dimensions.get("window");

export const AppLoadingScreen: React.FC<AppLoadingScreenProps> = ({ onLoaded }) => {
  const pulse = useSharedValue(1);
  const ringScale = useSharedValue(0.8);
  const ringOpacity = useSharedValue(0.6);
  const progress = useSharedValue(0);

  useEffect(() => {
    // Pulse animation
    pulse.value = withRepeat(
      withSequence(
        withTiming(1.08, { duration: 700, easing: Easing.inOut(Easing.ease) }),
        withTiming(1.0, { duration: 700, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      true
    );

    // Expanding security ring
    ringScale.value = withRepeat(
      withTiming(1.6, { duration: 1400, easing: Easing.out(Easing.ease) }),
      -1,
      false
    );
    ringOpacity.value = withRepeat(
      withTiming(0, { duration: 1400, easing: Easing.out(Easing.ease) }),
      -1,
      false
    );

    // Progress bar fill
    progress.value = withTiming(100, { duration: 1800, easing: Easing.bezier(0.25, 0.1, 0.25, 1) });

    const timer = setTimeout(() => {
      onLoaded();
    }, 2000);

    return () => clearTimeout(timer);
  }, []);

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.value }],
  }));

  const ringStyle = useAnimatedStyle(() => ({
    transform: [{ scale: ringScale.value }],
    opacity: ringOpacity.value,
  }));

  const progressStyle = useAnimatedStyle(() => ({
    width: `${progress.value}%`,
  }));

  return (
    <Animated.View exiting={FadeOut.duration(400)} style={styles.container}>
      {/* Concentric expanding wave */}
      <Animated.View style={[styles.outerRing, ringStyle]} />

      {/* Main Shield Emblem with Pulse */}
      <Animated.View style={[styles.shieldWrapper, pulseStyle]}>
        <Image
          source={require("../../assets/shield_brand.png")}
          style={{ width: 88, height: 88, borderRadius: 24 }}
          resizeMode="cover"
        />
      </Animated.View>

      <Text style={styles.appTitle}>AEGIS</Text>
      <Text style={styles.appSubtitle}>Neural Scam Call & Audio Deepfake Guard</Text>

      {/* Progress Line */}
      <View style={styles.progressTrack}>
        <Animated.View style={[styles.progressFill, progressStyle]} />
      </View>

      <View style={styles.footerNote}>
        <Cpu size={14} color="#64748B" />
        <Text style={styles.footerText}>Initializing on-device DPDP privacy sandbox...</Text>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    top: 0,
    left: 0,
    width,
    height,
    backgroundColor: "#F8FAFC",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 9999,
  },
  outerRing: {
    position: "absolute",
    width: 140,
    height: 140,
    borderRadius: 70,
    borderWidth: 2,
    borderColor: "#A7F3D0",
  },
  shieldWrapper: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#059669",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 8,
    borderWidth: 1,
    borderColor: "#D1FAE5",
    marginBottom: 20,
  },
  appTitle: {
    fontSize: 28,
    fontWeight: "900",
    color: "#0F172A",
    letterSpacing: 2,
  },
  appSubtitle: {
    fontSize: 13,
    color: "#64748B",
    fontWeight: "600",
    marginTop: 6,
    marginBottom: 36,
  },
  progressTrack: {
    width: 180,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#E2E8F0",
    overflow: "hidden",
    marginBottom: 16,
  },
  progressFill: {
    height: "100%",
    backgroundColor: "#059669",
    borderRadius: 2,
  },
  footerNote: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 8,
  },
  footerText: {
    fontSize: 11,
    color: "#64748B",
    fontWeight: "500",
  },
});
