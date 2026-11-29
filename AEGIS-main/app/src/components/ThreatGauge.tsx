import React, { useEffect } from "react";
import { View, Text, StyleSheet } from "react-native";
import Svg, { Circle, Defs, LinearGradient, Stop } from "react-native-svg";
import Animated, {
  useSharedValue,
  useAnimatedProps,
  withTiming,
  Easing,
} from "react-native-reanimated";
import { ShieldAlert, CheckCircle2, AlertTriangle, FileText, AudioWaveform } from "lucide-react-native";

interface ThreatGaugeProps {
  score: number; // 0 - 100
  nlpWeightScore?: number;
  voiceWeightScore?: number;
}

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

export const ThreatGauge: React.FC<ThreatGaugeProps> = ({
  score,
  nlpWeightScore = 94,
  voiceWeightScore = 82,
}) => {
  const size = 180;
  const strokeWidth = 14;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  const animatedProgress = useSharedValue(0);

  useEffect(() => {
    animatedProgress.value = withTiming(score / 100, {
      duration: 1200,
      easing: Easing.bezier(0.25, 0.1, 0.25, 1),
    });
  }, [score]);

  const animatedProps = useAnimatedProps(() => {
    const strokeDashoffset = circumference * (1 - animatedProgress.value);
    return {
      strokeDashoffset,
    };
  });

  const getThemeColor = () => {
    if (score >= 75) return "#DC2626"; // Crimson
    if (score >= 40) return "#D97706"; // Amber
    return "#059669";                 // Emerald
  };

  const getThemeBg = () => {
    if (score >= 75) return "#FEE2E2";
    if (score >= 40) return "#FEF3C7";
    return "#D1FAE5";
  };

  const themeColor = getThemeColor();
  const themeBg = getThemeBg();

  const getStatusLabel = () => {
    if (score >= 75) return "CRITICAL DIGITAL ARREST SCAM";
    if (score >= 40) return "SUSPICIOUS / POTENTIAL SCAM";
    return "VERIFIED SAFE / NO THREAT";
  };

  return (
    <View style={styles.container}>
      {/* SVG Radial Meter */}
      <View style={styles.gaugeWrapper}>
        <Svg width={size} height={size}>
          <Defs>
            <LinearGradient id="scoreGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <Stop
                offset="0%"
                stopColor={score >= 75 ? "#EF4444" : score >= 40 ? "#F59E0B" : "#10B981"}
              />
              <Stop
                offset="100%"
                stopColor={score >= 75 ? "#991B1B" : score >= 40 ? "#D97706" : "#047857"}
              />
            </LinearGradient>
          </Defs>

          {/* Track Circle */}
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="#F1F5F9"
            strokeWidth={strokeWidth}
            fill="none"
          />

          {/* Progress Arc */}
          <AnimatedCircle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="url(#scoreGrad)"
            strokeWidth={strokeWidth}
            strokeDasharray={`${circumference} ${circumference}`}
            animatedProps={animatedProps}
            strokeLinecap="round"
            fill="none"
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
          />
        </Svg>

        {/* Center Content */}
        <View style={styles.centerTextContainer}>
          <Text style={[styles.scoreNumber, { color: themeColor }]}>{score}</Text>
          <Text style={styles.scoreMax}>RISK INDEX</Text>
          <View style={[styles.badgePill, { backgroundColor: themeBg }]}>
            {score >= 75 ? (
              <ShieldAlert size={12} color={themeColor} />
            ) : score >= 40 ? (
              <AlertTriangle size={12} color={themeColor} />
            ) : (
              <CheckCircle2 size={12} color={themeColor} />
            )}
            <Text style={[styles.badgePillText, { color: themeColor }]}>
              {score >= 75 ? "HIGH RISK" : score >= 40 ? "CAUTION" : "SAFE"}
            </Text>
          </View>
        </View>
      </View>

      {/* Title & Description */}
      <Text style={[styles.title, { color: themeColor }]}>{getStatusLabel()}</Text>
      <Text style={styles.subtitle}>
        {score >= 75
          ? "Coercive authority impersonation mimicking law enforcement to compel emergency financial transfers."
          : score >= 40
          ? "Unverified institutional claims and pressure tactics detected. Exercise caution."
          : "Normal conversation patterns. No extortion or manipulation detected."}
      </Text>

        {/* Dual Pillar Progress Indicators */}
        <View style={styles.pillarContainer}>
          {/* NLP Pillar */}
          <View style={styles.pillarCard}>
            <View style={styles.pillarHeader}>
              <View style={{ flex: 1, marginRight: 6 }}>
                <View style={styles.pillarTitleRow}>
                  <FileText
                    size={14}
                    color={score >= 75 ? "#DC2626" : score >= 40 ? "#D97706" : "#059669"}
                  />
                  <Text style={styles.pillarTitle}>Coercion NLP</Text>
                </View>
                <Text style={styles.pillarSub}>60% AI Weight</Text>
              </View>
              <View
                style={[
                  styles.scorePill,
                  {
                    backgroundColor:
                      score >= 75 ? "#FEE2E2" : score >= 40 ? "#FEF3C7" : "#D1FAE5",
                  },
                ]}
              >
                <Text
                  style={[
                    styles.pillarValue,
                    {
                      color:
                        score >= 75 ? "#DC2626" : score >= 40 ? "#D97706" : "#059669",
                    },
                  ]}
                >
                  {nlpWeightScore}%
                </Text>
              </View>
            </View>
            <View style={styles.progressBarBg}>
              <View
                style={[
                  styles.progressBarFill,
                  {
                    width: `${Math.min(100, nlpWeightScore)}%`,
                    backgroundColor:
                      score >= 75 ? "#DC2626" : score >= 40 ? "#D97706" : "#059669",
                  },
                ]}
              />
            </View>
            <Text style={styles.pillarDesc}>
              {score >= 75
                ? "Extortion & coercion language detected"
                : score >= 40
                ? "Pressure & urgency cues flagged"
                : "Safe conversation patterns verified"}
            </Text>
          </View>

          {/* Voice Deepfake Pillar */}
          <View style={styles.pillarCard}>
            <View style={styles.pillarHeader}>
              <View style={{ flex: 1, marginRight: 6 }}>
                <View style={styles.pillarTitleRow}>
                  <AudioWaveform
                    size={14}
                    color={score >= 75 ? "#DC2626" : score >= 40 ? "#D97706" : "#059669"}
                  />
                  <Text style={styles.pillarTitle}>Voice Clone</Text>
                </View>
                <Text style={styles.pillarSub}>40% AI Weight</Text>
              </View>
              <View
                style={[
                  styles.scorePill,
                  {
                    backgroundColor:
                      score >= 75 ? "#FEE2E2" : score >= 40 ? "#FEF3C7" : "#D1FAE5",
                  },
                ]}
              >
                <Text
                  style={[
                    styles.pillarValue,
                    {
                      color:
                        score >= 75 ? "#DC2626" : score >= 40 ? "#D97706" : "#059669",
                    },
                  ]}
                >
                  {voiceWeightScore}%
                </Text>
              </View>
            </View>
            <View style={styles.progressBarBg}>
              <View
                style={[
                  styles.progressBarFill,
                  {
                    width: `${Math.min(100, voiceWeightScore)}%`,
                    backgroundColor:
                      score >= 75 ? "#DC2626" : score >= 40 ? "#D97706" : "#059669",
                  },
                ]}
              />
            </View>
            <Text style={styles.pillarDesc}>
              {score >= 75
                ? "Vocoder synthetic artifacts detected"
                : score >= 40
                ? "Anomalous pitch frequencies detected"
                : "Natural human voice verified"}
            </Text>
          </View>
        </View>
      </View>
    );
  };

  const styles = StyleSheet.create({
    container: {
      alignItems: "center",
      paddingVertical: 16,
    },
    gaugeWrapper: {
      width: 180,
      height: 180,
      alignItems: "center",
      justifyContent: "center",
    },
    centerTextContainer: {
      position: "absolute",
      alignItems: "center",
      justifyContent: "center",
    },
    scoreNumber: {
      fontSize: 50,
      fontWeight: "900",
      letterSpacing: -1,
    },
    scoreMax: {
      fontSize: 11,
      color: "#64748B",
      fontWeight: "800",
      letterSpacing: 1,
      marginTop: -2,
    },
    badgePill: {
      flexDirection: "row",
      alignItems: "center",
      gap: 5,
      marginTop: 6,
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 14,
    },
    badgePillText: {
      fontSize: 11,
      fontWeight: "800",
      letterSpacing: 0.5,
    },
    title: {
      fontSize: 18,
      fontWeight: "800",
      letterSpacing: 0.5,
      marginTop: 18,
      textAlign: "center",
    },
    subtitle: {
      fontSize: 14,
      color: "#334155",
      textAlign: "center",
      marginTop: 8,
      lineHeight: 21,
      paddingHorizontal: 12,
      fontWeight: "500",
    },
    pillarContainer: {
      flexDirection: "row",
      gap: 12,
      marginTop: 22,
      width: "100%",
    },
    pillarCard: {
      flex: 1,
      backgroundColor: "#FFFFFF",
      padding: 14,
      borderRadius: 16,
      borderWidth: 1.5,
      borderColor: "#E2E8F0",
      shadowColor: "#0F172A",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.04,
      shadowRadius: 6,
      elevation: 2,
    },
    pillarHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 8,
    },
    pillarTitleRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
    },
    pillarTitle: {
      fontSize: 13,
      color: "#0F172A",
      fontWeight: "800",
    },
    pillarSub: {
      fontSize: 10,
      color: "#64748B",
      fontWeight: "700",
      marginTop: 1,
    },
    scorePill: {
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: 8,
      alignSelf: "flex-start",
    },
    pillarValue: {
      fontSize: 13,
      fontWeight: "900",
    },
    progressBarBg: {
      height: 7,
      backgroundColor: "#F1F5F9",
      borderRadius: 4,
      overflow: "hidden",
    },
    progressBarFill: {
      height: "100%",
      borderRadius: 4,
    },
    pillarDesc: {
      fontSize: 11,
      color: "#64748B",
      marginTop: 7,
      fontWeight: "600",
      lineHeight: 15,
    },
  });
