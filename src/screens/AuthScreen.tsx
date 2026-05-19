import React, { useState } from "react";
import { Alert, Platform, Pressable, Text, View } from "react-native";

import { BrandLockup } from "../components/BrandMark";
import { ActionButton, Body, Field, Screen, SectionCard, Title } from "../components/ui";
import { brand } from "../constants/brand";
import { AuthMode } from "../types";

export function AuthScreen({
  mode,
  onModeChange,
  onSignIn,
  onSignUp,
  onBackToLanding,
}: {
  mode: AuthMode;
  onModeChange: (mode: AuthMode) => void;
  onSignIn: (email: string, password: string) => Promise<{ ok: boolean; message?: string }>;
  onSignUp: (
    fullName: string,
    email: string,
    password: string
  ) => Promise<{ ok: boolean; message?: string }>;
  onBackToLanding?: () => void;
}) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [cooldownUntil, setCooldownUntil] = useState<number | null>(null);

  async function handleSubmit() {
    const now = Date.now();

    if (submitting) {
      return;
    }

    if (cooldownUntil && cooldownUntil > now) {
      const remainingSeconds = Math.max(1, Math.ceil((cooldownUntil - now) / 1000));
      Alert.alert(
        "Please wait",
        `Too many signup attempts were made recently. Please wait about ${remainingSeconds} seconds and try again.`
      );
      return;
    }

    if (mode === "signUp" && !fullName.trim()) {
      Alert.alert("Missing name", "Please enter your name to create the account.");
      return;
    }

    if (!email.trim()) {
      Alert.alert("Missing email", "Please enter your email to continue.");
      return;
    }

    if (!password) {
      Alert.alert(
        "Missing password",
        mode === "signUp"
          ? "Please enter a password to create your account."
          : "Please enter your password to sign in."
      );
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();

    try {
      setSubmitting(true);

      const result =
        mode === "signUp"
          ? await onSignUp(fullName.trim(), normalizedEmail, password)
          : await onSignIn(normalizedEmail, password);

      if (!result.ok) {
        const isEmailConfirmationMessage = result.message?.includes("confirm your email");
        const isRateLimitMessage = result.message?.toLowerCase().includes("too many signup attempts");

        if (isRateLimitMessage) {
          setCooldownUntil(Date.now() + 60_000);
        }

        Alert.alert(
          isEmailConfirmationMessage ? "Confirm your email" : "Unable to continue",
          result.message ?? "Please check your details and try again."
        );
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Screen scroll={false}>
      <View style={{ flex: 1, padding: 24, justifyContent: "center", gap: 20 }}>
        <View style={{ alignItems: "flex-start", gap: 12 }}>
          <BrandLockup size="sm" />
        </View>
        <Title>{mode === "signUp" ? "Create your account" : "Welcome back"}</Title>
        <Body>
          Sign in to {brand.name} to track recurring bills, reminders, and renewal pressure in one calm view.
        </Body>
        <SectionCard>
          <View style={{ gap: 14 }}>
            {mode === "signUp" ? (
              <Field label="Full name" value={fullName} onChangeText={setFullName} />
            ) : null}
            <Field
              label="Email"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              placeholder="you@example.com"
              autoCapitalize="none"
            />
            <Field
              label="Password"
              value={password}
              onChangeText={setPassword}
              placeholder="At least 6 characters"
              secureTextEntry
              autoCapitalize="none"
            />
            <ActionButton
              label={
                submitting
                  ? mode === "signUp"
                    ? "Creating account..."
                    : "Signing in..."
                  : mode === "signUp"
                    ? "Create account"
                    : "Sign in"
              }
              onPress={handleSubmit}
              disabled={submitting}
            />
          </View>
        </SectionCard>
        <Pressable
          disabled={submitting}
          onPress={() => onModeChange(mode === "signUp" ? "signIn" : "signUp")}
          style={{ alignItems: "center" }}
        >
          <Text style={{ color: "#d9e5f4", fontWeight: "700" }}>
            {mode === "signUp" ? "Already have an account? Sign in" : "Need an account? Create one"}
          </Text>
        </Pressable>
        {Platform.OS === "web" && onBackToLanding ? (
          <Pressable
            disabled={submitting}
            onPress={onBackToLanding}
            style={{ alignItems: "center" }}
          >
            <Text style={{ color: "#91b8de", fontWeight: "700" }}>Back to landing page</Text>
          </Pressable>
        ) : null}
      </View>
    </Screen>
  );
}
