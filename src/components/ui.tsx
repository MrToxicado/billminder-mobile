import React from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  ViewStyle,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { palette, spacing } from "../constants/theme";

export function Screen({
  children,
  scroll = true,
}: {
  children: React.ReactNode;
  scroll?: boolean;
}) {
  const insets = useSafeAreaInsets();
  const topPadding = insets.top + spacing.lg;
  const bottomPadding = insets.bottom + spacing.xl;

  if (!scroll) {
    return (
      <LinearGradient colors={[palette.night, palette.storm]} style={styles.root}>
        <View style={[styles.fixedContent, { paddingTop: topPadding, paddingBottom: bottomPadding }]}>
          {children}
        </View>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient colors={[palette.night, palette.storm]} style={styles.root}>
      <ScrollView
        style={styles.root}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingTop: topPadding, paddingBottom: bottomPadding },
        ]}
      >
        {children}
      </ScrollView>
    </LinearGradient>
  );
}

export function SectionCard({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: ViewStyle;
}) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function Title({ children }: { children: React.ReactNode }) {
  return <Text style={styles.title}>{children}</Text>;
}

export function Eyebrow({ children }: { children: React.ReactNode }) {
  return <Text style={styles.eyebrow}>{children}</Text>;
}

export function Body({ children, muted = false }: { children: React.ReactNode; muted?: boolean }) {
  return <Text style={[styles.body, muted && styles.muted]}>{children}</Text>;
}

export function Field({
  label,
  value,
  onChangeText,
  placeholder,
  multiline = false,
  keyboardType,
  secureTextEntry = false,
  autoCapitalize = "sentences",
}: {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  multiline?: boolean;
  keyboardType?: "default" | "email-address" | "numeric";
  secureTextEntry?: boolean;
  autoCapitalize?: "none" | "sentences" | "words" | "characters";
}) {
  return (
    <View style={styles.fieldWrap}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        style={[styles.field, multiline && styles.multiField]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={palette.slate}
        keyboardType={keyboardType}
        multiline={multiline}
        secureTextEntry={secureTextEntry}
        autoCapitalize={autoCapitalize}
      />
    </View>
  );
}

export function Chip({
  active,
  label,
  onPress,
}: {
  active: boolean;
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable onPress={onPress} style={[styles.chip, active && styles.chipActive]}>
      <Text style={[styles.chipText, active && styles.chipTextActive]}>{label}</Text>
    </Pressable>
  );
}

export function ActionButton({
  label,
  onPress,
  secondary = false,
  disabled = false,
}: {
  label: string;
  onPress: () => void;
  secondary?: boolean;
  disabled?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={[
        styles.button,
        secondary && styles.secondaryButton,
        disabled && styles.buttonDisabled,
      ]}
    >
      <Text
        style={[
          styles.buttonLabel,
          secondary && styles.secondaryLabel,
          disabled && styles.buttonLabelDisabled,
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: spacing.lg,
    gap: spacing.md,
    minHeight: "100%",
  },
  fixedContent: {
    flex: 1,
    paddingHorizontal: spacing.lg,
  },
  card: {
    backgroundColor: palette.card,
    borderRadius: 24,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  title: {
    color: palette.cream,
    fontSize: 30,
    fontWeight: "800",
    lineHeight: 36,
  },
  eyebrow: {
    color: palette.mint,
    fontSize: 12,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 1.3,
  },
  body: {
    color: palette.ink,
    fontSize: 15,
    lineHeight: 22,
  },
  muted: {
    color: palette.slate,
  },
  fieldWrap: {
    gap: 8,
  },
  fieldLabel: {
    color: palette.cream,
    fontSize: 13,
    fontWeight: "700",
  },
  field: {
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: "#0d1b2d",
    color: palette.cream,
    fontSize: 16,
  },
  multiField: {
    minHeight: 110,
    textAlignVertical: "top",
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "#294762",
    backgroundColor: "#0d1b2d",
  },
  chipActive: {
    borderColor: palette.sky,
    backgroundColor: "#14314f",
  },
  chipText: {
    color: palette.ink,
    fontWeight: "700",
  },
  chipTextActive: {
    color: palette.cream,
  },
  button: {
    backgroundColor: palette.cream,
    borderRadius: 18,
    paddingVertical: 15,
    alignItems: "center",
  },
  secondaryButton: {
    backgroundColor: "#17324f",
  },
  buttonLabel: {
    color: palette.night,
    fontSize: 15,
    fontWeight: "800",
  },
  secondaryLabel: {
    color: palette.cream,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonLabelDisabled: {
    opacity: 0.8,
  },
});
