import React from "react";
import { Alert, Platform, View } from "react-native";

import { ActionButton, Body, Eyebrow, Screen, SectionCard, Title } from "../components/ui";
import { useApp } from "../services/AppProvider";
import { isOwnerEmail } from "../utils/admin";

export function SettingsScreen({
  onOpenPaywall,
  onOpenLanding,
  onOpenWaitlistInsights,
}: {
  onOpenPaywall: () => void;
  onOpenLanding?: () => void;
  onOpenWaitlistInsights?: () => void;
}) {
  const {
    entitlement,
    loadLaunchDemoData,
    presentationMode,
    setPresentationMode,
    signOut,
    user,
  } = useApp();
  const canViewInsights = isOwnerEmail(user?.email);

  async function handleLoadLaunchDemoData() {
    const result = await loadLaunchDemoData();

    Alert.alert(result.ok ? "Demo data ready" : "Unable to continue", result.message ?? "");
  }

  return (
    <Screen>
      <View style={{ gap: 16 }}>
        <Eyebrow>Settings</Eyebrow>
        <Title>{presentationMode ? "Your account." : "Account and release readiness."}</Title>
        <SectionCard>
          <Body>{user?.fullName}</Body>
          <Body muted>{user?.email}</Body>
        </SectionCard>
        <SectionCard>
          <Body>Market: United Kingdom</Body>
          <Body muted>Currency locked to GBP for this MVP.</Body>
          <Body muted>Subscription state: {entitlement.isPremium ? "Premium" : "Free"}</Body>
          {entitlement.plan ? <Body muted>Current plan: {entitlement.plan}</Body> : null}
          {!presentationMode ? <Body muted>Entitlement source: {entitlement.source}</Body> : null}
        </SectionCard>
        <SectionCard>
          <Eyebrow>{presentationMode ? "Sync and reminders" : "Trust and setup"}</Eyebrow>
          <Body>
            Your recurring items and reminders are tied to this account so the product stays consistent across refreshes and sign-ins.
          </Body>
          {presentationMode ? (
            <Body muted>Sign back in on this account to pick up the same due dates, reminder timing, and premium status.</Body>
          ) : (
            <Body muted>
              Use this screen to confirm which account is active before checking owner-only insights or testing reminder flows.
            </Body>
          )}
        </SectionCard>
        {!entitlement.isPremium ? (
          <ActionButton label="View premium" onPress={onOpenPaywall} />
        ) : null}
        {onOpenWaitlistInsights && canViewInsights && !presentationMode ? (
          <ActionButton label="View waitlist insights" onPress={onOpenWaitlistInsights} secondary />
        ) : null}
        {canViewInsights && !presentationMode ? (
          <ActionButton
            label="Load launch demo data"
            onPress={handleLoadLaunchDemoData}
            secondary
          />
        ) : null}
        {canViewInsights && presentationMode ? (
          <ActionButton
            label="Exit screenshot mode"
            onPress={() => setPresentationMode(false)}
            secondary
          />
        ) : null}
        {Platform.OS === "web" && onOpenLanding ? (
          <ActionButton label="Back to landing page" onPress={onOpenLanding} secondary />
        ) : null}
        <ActionButton label="Sign out" onPress={signOut} secondary />
      </View>
    </Screen>
  );
}
