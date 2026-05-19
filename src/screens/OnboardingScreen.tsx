import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { BrandLockup } from "../components/BrandMark";
import { ActionButton, Body, Eyebrow, Screen, SectionCard, Title } from "../components/ui";
import { brand } from "../constants/brand";
import { palette } from "../constants/theme";

export function OnboardingScreen({
  onContinue,
}: {
  onContinue: () => void;
}) {
  return (
    <Screen scroll={false}>
      <View style={{ flex: 1, justifyContent: "space-between", padding: 24 }}>
        <View style={{ gap: 20, marginTop: 52 }}>
          <View style={{ gap: 10 }}>
            <Eyebrow>{brand.launchMarket} finance MVP</Eyebrow>
            <BrandLockup size="md" />
          </View>
          <Title>{brand.tagline}</Title>
          <Body>
            {brand.shortPitch}
          </Body>
          <View style={styles.highlightRow}>
            <View style={styles.highlightCard}>
              <Text style={styles.highlightValue}>5 min</Text>
              <Body muted>Typical setup for your first recurring item.</Body>
            </View>
            <View style={styles.highlightCard}>
              <Text style={styles.highlightValue}>1 view</Text>
              <Body muted>See due soon, renewals, and monthly load together.</Body>
            </View>
          </View>
        </View>

        <View style={{ gap: 16 }}>
          <SectionCard>
            <Eyebrow>What premium unlocks</Eyebrow>
            <Body>Unlimited bills, smarter renewal insights, multiple reminders, and monthly forecasts.</Body>
          </SectionCard>
          <SectionCard>
            <Eyebrow>Built for busy individuals</Eyebrow>
            <Body>Add recurring payments manually in under five minutes and get iPhone-ready reminder flows.</Body>
          </SectionCard>
          <SectionCard>
            <Eyebrow>Why people keep it</Eyebrow>
            <Body>It is not a budgeting maze. You add the recurring payments you care about and get clear next-step visibility.</Body>
          </SectionCard>
          <ActionButton label="Create account" onPress={onContinue} />
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  highlightRow: {
    flexDirection: "row",
    gap: 12,
    flexWrap: "wrap",
  },
  highlightCard: {
    flex: 1,
    minWidth: 150,
    backgroundColor: "#0c1a2b",
    borderWidth: 1,
    borderColor: "#24435f",
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 4,
  },
  highlightValue: {
    color: palette.cream,
    fontSize: 24,
    fontWeight: "900",
  },
});
