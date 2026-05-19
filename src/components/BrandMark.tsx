import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { brand } from "../constants/brand";

type BrandSize = "sm" | "md" | "lg";

export function BrandMark({
  size = "md",
}: {
  size?: BrandSize;
}) {
  const config = sizeMap[size];

  return (
    <View
      style={[
        styles.markFrame,
        {
          width: config.markFrame,
          height: config.markFrame,
          borderRadius: config.markRadius,
        },
      ]}
    >
      <Text
        style={[
          styles.markText,
          {
            fontSize: config.markTextSize,
            letterSpacing: config.markLetterSpacing,
          },
        ]}
      >
        BM
      </Text>
    </View>
  );
}

export function BrandLockup({
  size = "md",
}: {
  size?: BrandSize;
}) {
  const config = sizeMap[size];

  return (
    <View style={[styles.lockup, { gap: config.gap }]}>
      <BrandMark size={size} />
      <Text
        style={[
          styles.wordmark,
          {
            fontSize: config.textSize,
            letterSpacing: config.letterSpacing,
          },
        ]}
      >
        {brand.name}
      </Text>
    </View>
  );
}

const sizeMap = {
  sm: {
    markFrame: 42,
    markRadius: 14,
    markTextSize: 16,
    markLetterSpacing: -0.4,
    textSize: 24,
    letterSpacing: -0.5,
    gap: 10,
  },
  md: {
    markFrame: 54,
    markRadius: 18,
    markTextSize: 20,
    markLetterSpacing: -0.5,
    textSize: 30,
    letterSpacing: -0.7,
    gap: 12,
  },
  lg: {
    markFrame: 66,
    markRadius: 22,
    markTextSize: 24,
    markLetterSpacing: -0.7,
    textSize: 36,
    letterSpacing: -0.9,
    gap: 14,
  },
} as const;

const styles = StyleSheet.create({
  lockup: {
    flexDirection: "row",
    alignItems: "center",
  },
  markFrame: {
    backgroundColor: "#0f1d33",
    borderWidth: 1,
    borderColor: "#29476c",
    justifyContent: "center",
    alignItems: "center",
  },
  markText: {
    color: "#f4f1ea",
    fontWeight: "900",
  },
  wordmark: {
    color: "#f4f1ea",
    fontWeight: "800",
  },
});
