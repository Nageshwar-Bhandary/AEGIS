import React, { useEffect } from "react";
import { View, Text, StyleSheet } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  Easing,
} from "react-native-reanimated";
import { Radio, Mic } from "lucide-react-native";

interface AudioWaveformVisualizerProps {
  isRecording: boolean;
  duration?: number;
}

const BAR_COUNT = 16;
// Initial randomized wave heights
const BASE_HEIGHTS = [14, 28, 42, 22, 50, 36, 18, 46, 32, 54, 20, 38, 48, 24, 16, 30];

export const AudioWaveformVisualizer: React.FC<AudioWaveformVisualizerProps> = ({
  isRecording,
  duration = 0,
}) => {
  // Shared values for bars
  const barHeights = Array.from({ length: BAR_COUNT }, (_, i) =>
    useSharedValue(BASE_HEIGHTS[i % BASE_HEIGHTS.length])
  );

  const pulse = useSharedValue(1);

  useEffect(() => {
    if (isRecording) {
      // Pulse animation for recording badge
      pulse.value = withRepeat(
        withSequence(
          withTiming(1.2, { duration: 500, easing: Easing.inOut(Easing.ease) }),
          withTiming(1.0, { duration: 500, easing: Easing.inOut(Easing.ease) })
        ),
        -1,
        true
      );

      // Random dynamic bouncing heights for each bar
      barHeights.forEach((bar, idx) => {
        const minH = 10 + (idx % 4) * 4;
        const maxH = 35 + ((idx * 7) % 30);
        const dur = 200 + ((idx * 37) % 250);

        bar.value = withRepeat(
          withSequence(
            withTiming(maxH, { duration: dur, easing: Easing.inOut(Easing.ease) }),
            withTiming(minH, { duration: dur, easing: Easing.inOut(Easing.ease) })
          ),
          -1,
          true
        );
      });
    } else {
      pulse.value = 1;
      barHeights.forEach((bar, idx) => {
        bar.value = withTiming(BASE_HEIGHTS[idx % BASE_HEIGHTS.length] * 0.4, { duration: 300 });
      });
    }
  }, [isRecording]);

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.value }],
  }));

  return (
    <View style={styles.container}>
      {/* Live Frequency Header */}
      <View style={styles.statusRow}>
        <View style={styles.liveIndicatorWrap}>
          <Animated.View
            style={[
              styles.liveDot,
              isRecording ? styles.liveDotActive : styles.liveDotIdle,
              pulseStyle,
            ]}
          />
          <Text style={[styles.liveText, isRecording && styles.liveTextActive]}>
            {isRecording ? "LIVE AUDIO STREAM" : "MICROPHONE READY"}
          </Text>
        </View>

        <Text style={styles.samplingBadge}>16 kHz • PCM MONO</Text>
      </View>

      {/* Dynamic Sound Waveform Bars */}
      <View style={styles.waveformTrack}>
        {barHeights.map((barVal, index) => {
          const animatedStyle = useAnimatedStyle(() => ({
            height: barVal.value,
          }));

          const isCenter = index >= 5 && index <= 10;
          return (
            <Animated.View
              key={index}
              style={[
                styles.waveformBar,
                animatedStyle,
                isRecording
                  ? isCenter
                    ? styles.barCenterActive
                    : styles.barActive
                  : styles.barIdle,
              ]}
            />
          );
        })}
      </View>

      {/* Acoustic HUD Subtext */}
      <View style={styles.hudFooter}>
        <Text style={styles.hudText}>
          {isRecording
            ? `Capturing Acoustics • ${duration}s • RMS: -16.4 dB`
            : "Acoustic spectrum idle • Tap to start sampling"}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: "100%",
    backgroundColor: "#0F172A",
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 16,
    marginVertical: 10,
    borderWidth: 1,
    borderColor: "#1E293B",
  },
  statusRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  liveIndicatorWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  liveDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  liveDotActive: {
    backgroundColor: "#EF4444",
  },
  liveDotIdle: {
    backgroundColor: "#64748B",
  },
  liveText: {
    fontSize: 10,
    fontWeight: "800",
    color: "#64748B",
    letterSpacing: 0.8,
  },
  liveTextActive: {
    color: "#F87171",
  },
  samplingBadge: {
    fontSize: 10,
    fontWeight: "700",
    color: "#38BDF8",
    backgroundColor: "rgba(56, 189, 248, 0.12)",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    fontFamily: "monospace",
  },
  waveformTrack: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    height: 60,
    paddingHorizontal: 4,
  },
  waveformBar: {
    width: 4,
    borderRadius: 3,
    minHeight: 6,
  },
  barActive: {
    backgroundColor: "#EF4444",
  },
  barCenterActive: {
    backgroundColor: "#F97316",
  },
  barIdle: {
    backgroundColor: "#334155",
  },
  hudFooter: {
    marginTop: 10,
    alignItems: "center",
  },
  hudText: {
    fontSize: 11,
    color: "#94A3B8",
    fontWeight: "500",
  },
});
