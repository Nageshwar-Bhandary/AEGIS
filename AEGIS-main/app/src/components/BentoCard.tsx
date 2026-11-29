import React from "react";
import { View, StyleSheet, ViewStyle, StyleProp } from "react-native";
import { AnimatedPressable } from "./AnimatedPressable";

interface BentoCardProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
  variant?: "default" | "elevated" | "crimson" | "amber" | "emerald";
}

export const BentoCard: React.FC<BentoCardProps> = ({
  children,
  style,
  onPress,
  variant = "default",
}) => {
  const getVariantStyle = (): ViewStyle => {
    switch (variant) {
      case "elevated":
        return styles.elevated;
      case "crimson":
        return styles.crimson;
      case "amber":
        return styles.amber;
      case "emerald":
        return styles.emerald;
      default:
        return styles.default;
    }
  };

  const cardContent = (
    <View style={[styles.cardBase, getVariantStyle(), style]}>{children}</View>
  );

  if (onPress) {
    return (
      <AnimatedPressable onPress={onPress} style={{ width: "100%" }}>
        {cardContent}
      </AnimatedPressable>
    );
  }

  return cardContent;
};

const styles = StyleSheet.create({
  cardBase: {
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 12,
    elevation: 2,
  },
  default: {
    backgroundColor: "#FFFFFF",
    borderColor: "#E2E8F0",
  },
  elevated: {
    backgroundColor: "#FFFFFF",
    borderColor: "#CBD5E1",
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 4,
  },
  crimson: {
    backgroundColor: "#FFF8F8",
    borderColor: "#FECACA",
    shadowColor: "#DC2626",
    shadowOpacity: 0.06,
  },
  amber: {
    backgroundColor: "#FFFDF5",
    borderColor: "#FDE68A",
    shadowColor: "#D97706",
    shadowOpacity: 0.06,
  },
  emerald: {
    backgroundColor: "#F6FEF9",
    borderColor: "#A7F3D0",
    shadowColor: "#059669",
    shadowOpacity: 0.06,
  },
});
