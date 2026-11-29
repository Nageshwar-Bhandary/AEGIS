import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Modal,
  Dimensions,
} from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withSequence,
  Easing,
  FadeIn,
  FadeOut,
  SlideInDown,
} from "react-native-reanimated";
import {
  ShieldAlert,
  Cpu,
  AudioWaveform,
  CheckCircle2,
  Lock,
  ArrowRight,
} from "lucide-react-native";
import { AnimatedPressable } from "./AnimatedPressable";

interface AudioProcessingModalProps {
  visible: boolean;
  onComplete: () => void;
  onClose: () => void;
}

const { width } = Dimensions.get("window");

const PIPELINE_STEPS = [
  { id: 1, label: "Audio normalization & 16kHz resampling", delay: 600 },
  { id: 2, label: "Whisper.cpp regional dialect transcription", delay: 1400 },
  { id: 3, label: "FinBERT legal coercion & scam taxonomy scan", delay: 2200 },
  { id: 4, label: "AASIST & LFCC vocoder artifact detection", delay: 3000 },
  { id: 5, label: "Synthesizing multimodal forensic risk report", delay: 3800 },
];

export const AudioProcessingModal: React.FC<AudioProcessingModalProps> = ({
  visible,
  onComplete,
  onClose,
}) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [isDone, setIsDone] = useState(false);

  // Equalizer bar animations
  const bar1 = useSharedValue(12);
  const bar2 = useSharedValue(24);
  const bar3 = useSharedValue(18);
  const bar4 = useSharedValue(32);
  const bar5 = useSharedValue(15);
  const pulseScale = useSharedValue(1);

  useEffect(() => {
    if (visible) {
      setCurrentStep(0);
      setIsDone(false);

      // Start waveform bouncing animation
      bar1.value = withRepeat(
        withSequence(
          withTiming(38, { duration: 320, easing: Easing.ease }),
          withTiming(10, { duration: 320, easing: Easing.ease })
        ),
        -1,
        true
      );
      bar2.value = withRepeat(
        withSequence(
          withTiming(48, { duration: 260, easing: Easing.ease }),
          withTiming(14, { duration: 260, easing: Easing.ease })
        ),
        -1,
        true
      );
      bar3.value = withRepeat(
        withSequence(
          withTiming(55, { duration: 350, easing: Easing.ease }),
          withTiming(18, { duration: 350, easing: Easing.ease })
        ),
        -1,
        true
      );
      bar4.value = withRepeat(
        withSequence(
          withTiming(44, { duration: 280, easing: Easing.ease }),
          withTiming(12, { duration: 280, easing: Easing.ease })
        ),
        -1,
        true
      );
      bar5.value = withRepeat(
        withSequence(
          withTiming(36, { duration: 310, easing: Easing.ease }),
          withTiming(8, { duration: 310, easing: Easing.ease })
        ),
        -1,
        true
      );

      pulseScale.value = withRepeat(
        withSequence(
          withTiming(1.15, { duration: 900, easing: Easing.inOut(Easing.ease) }),
          withTiming(1.0, { duration: 900, easing: Easing.inOut(Easing.ease) })
        ),
        -1,
        true
      );

      // Step progression timers
      const t1 = setTimeout(() => setCurrentStep(1), 700);
      const t2 = setTimeout(() => setCurrentStep(2), 1500);
      const t3 = setTimeout(() => setCurrentStep(3), 2300);
      const t4 = setTimeout(() => setCurrentStep(4), 3100);
      const t5 = setTimeout(() => {
        setCurrentStep(5);
        setIsDone(true);
      }, 4000);

      return () => {
        clearTimeout(t1);
        clearTimeout(t2);
        clearTimeout(t3);
        clearTimeout(t4);
        clearTimeout(t5);
      };
    }
  }, [visible]);

  const barStyle1 = useAnimatedStyle(() => ({ height: bar1.value }));
  const barStyle2 = useAnimatedStyle(() => ({ height: bar2.value }));
  const barStyle3 = useAnimatedStyle(() => ({ height: bar3.value }));
  const barStyle4 = useAnimatedStyle(() => ({ height: bar4.value }));
  const barStyle5 = useAnimatedStyle(() => ({ height: bar5.value }));
  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulseScale.value }],
  }));

  if (!visible) return null;

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.backdrop}>
        <Animated.View
          entering={SlideInDown.springify().damping(18)}
          style={styles.sheetContainer}
        >
          {/* Header pill indicator */}
          <View style={styles.dragIndicator} />

          {/* Top Title & Offline security badge */}
          <View style={styles.sheetHeader}>
            <View>
              <Text style={styles.sheetTitle}>
                {isDone ? "Forensic Scan Complete" : "Analyzing Call Audio"}
              </Text>
              <Text style={styles.sheetSubtitle}>
                {isDone
                  ? "Multi-signal threat analysis synthesized"
                  : "On-device neural inference pipeline running"}
              </Text>
            </View>
            <View style={styles.offlinePill}>
              <Lock size={12} color="#059669" />
              <Text style={styles.offlineText}>100% PRIVATE</Text>
            </View>
          </View>

          {/* Pulsing Waveform Visualizer Disc */}
          <View style={styles.visualizerContainer}>
            <Animated.View style={[styles.pulseRing, pulseStyle]} />
            <View style={styles.coreDisc}>
              <View style={styles.equalizerRow}>
                <Animated.View style={[styles.eqBar, barStyle1]} />
                <Animated.View style={[styles.eqBar, barStyle2]} />
                <Animated.View style={[styles.eqBar, barStyle3]} />
                <Animated.View style={[styles.eqBar, barStyle4]} />
                <Animated.View style={[styles.eqBar, barStyle5]} />
              </View>
            </View>
          </View>

          {/* Step Progress Checklist */}
          <View style={styles.stepsContainer}>
            {PIPELINE_STEPS.map((step, idx) => {
              const completed = currentStep > idx;
              const active = currentStep === idx;
              return (
                <View key={step.id} style={styles.stepRow}>
                  <View
                    style={[
                      styles.stepIconWrap,
                      completed
                        ? styles.stepIconCompleted
                        : active
                        ? styles.stepIconActive
                        : styles.stepIconPending,
                    ]}
                  >
                    {completed ? (
                      <CheckCircle2 size={14} color="#059669" />
                    ) : (
                      <View
                        style={[
                          styles.dot,
                          active && { backgroundColor: "#2563EB" },
                        ]}
                      />
                    )}
                  </View>
                  <Text
                    style={[
                      styles.stepLabel,
                      completed && styles.stepLabelCompleted,
                      active && styles.stepLabelActive,
                    ]}
                  >
                    {step.label}
                  </Text>
                </View>
              );
            })}
          </View>

          {/* Bottom Action Button */}
          {isDone ? (
            <Animated.View entering={FadeIn.duration(400)}>
              <AnimatedPressable
                style={styles.completeBtn}
                onPress={() => {
                  onClose();
                  onComplete();
                }}
              >
                <Text style={styles.completeBtnText}>VIEW FORENSIC REPORT</Text>
                <ArrowRight size={18} color="#FFFFFF" />
              </AnimatedPressable>
            </Animated.View>
          ) : (
            <View style={styles.waitingNotice}>
              <Cpu size={14} color="#64748B" />
              <Text style={styles.waitingText}>
                Zero bytes transmitted to cloud. Executing on your NPU / CPU.
              </Text>
            </View>
          )}
        </Animated.View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.65)",
    justifyContent: "flex-end",
  },
  sheetContainer: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 22,
    paddingTop: 12,
    paddingBottom: 36,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: -6 },
    shadowOpacity: 0.15,
    shadowRadius: 24,
    elevation: 20,
  },
  dragIndicator: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#CBD5E1",
    alignSelf: "center",
    marginBottom: 16,
  },
  sheetHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 20,
  },
  sheetTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#0F172A",
    letterSpacing: -0.2,
  },
  sheetSubtitle: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 2,
    fontWeight: "500",
  },
  offlinePill: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#ECFDF5",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#A7F3D0",
    gap: 4,
  },
  offlineText: {
    fontSize: 10,
    fontWeight: "800",
    color: "#059669",
    letterSpacing: 0.5,
  },
  visualizerContainer: {
    alignItems: "center",
    justifyContent: "center",
    marginVertical: 14,
    height: 110,
  },
  pulseRing: {
    position: "absolute",
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "#E0E7FF",
    opacity: 0.5,
  },
  coreDisc: {
    width: 82,
    height: 82,
    borderRadius: 41,
    backgroundColor: "#0F172A",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#2563EB",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 8,
  },
  equalizerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    height: 50,
  },
  eqBar: {
    width: 4,
    borderRadius: 2,
    backgroundColor: "#38BDF8",
  },
  stepsContainer: {
    backgroundColor: "#F8FAFC",
    borderRadius: 16,
    padding: 14,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    gap: 10,
  },
  stepRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  stepIconWrap: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  stepIconCompleted: {
    backgroundColor: "#D1FAE5",
  },
  stepIconActive: {
    backgroundColor: "#DBEAFE",
  },
  stepIconPending: {
    backgroundColor: "#E2E8F0",
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#94A3B8",
  },
  stepLabel: {
    fontSize: 12,
    color: "#64748B",
    fontWeight: "500",
    flex: 1,
  },
  stepLabelCompleted: {
    color: "#059669",
    fontWeight: "600",
  },
  stepLabelActive: {
    color: "#0F172A",
    fontWeight: "700",
  },
  completeBtn: {
    flexDirection: "row",
    backgroundColor: "#0F172A",
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 5,
  },
  completeBtnText: {
    color: "#FFFFFF",
    fontWeight: "800",
    fontSize: 13,
    letterSpacing: 0.8,
  },
  waitingNotice: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 12,
  },
  waitingText: {
    fontSize: 11,
    color: "#64748B",
    fontWeight: "500",
  },
});
