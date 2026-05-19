import React, { useEffect, useMemo, useRef, useState } from "react";
import { Alert, Platform, Pressable, StyleSheet, Text, View } from "react-native";

import { BrandLockup } from "../components/BrandMark";
import {
  ActionButton,
  Body,
  Chip,
  Eyebrow,
  Field,
  Screen,
  SectionCard,
  Title,
} from "../components/ui";
import { palette } from "../constants/theme";
import { brand } from "../constants/brand";
import { createLandingEvent, createWaitlistSignup, isSupabaseConfigured } from "../services/supabase";

const painPointOptions = [
  "Surprise renewals",
  "Missed bill reminders",
  "Messy monthly planning",
  "Too many subscriptions",
] as const;
const landingSessionKey = "billminder.landing.session";

function getWebSessionId() {
  if (Platform.OS !== "web" || typeof window === "undefined") {
    return "native-session";
  }

  const existing = window.localStorage.getItem(landingSessionKey);

  if (existing) {
    return existing;
  }

  const created =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `session-${Date.now()}`;
  window.localStorage.setItem(landingSessionKey, created);
  return created;
}

function getLandingContext() {
  if (Platform.OS !== "web" || typeof window === "undefined" || typeof document === "undefined") {
    return {
      source: "landing_page",
      path: "/",
      referrer: "",
      campaign: "",
      deviceType: "native",
    };
  }

  const params = new URLSearchParams(window.location.search);
  const width = window.innerWidth;
  const deviceType = width < 768 ? "mobile" : width < 1080 ? "tablet" : "desktop";

  return {
    source: params.get("utm_source") || params.get("ref") || "direct",
    path: `${window.location.pathname}${window.location.search}`,
    referrer: document.referrer || "",
    campaign: params.get("utm_campaign") || "",
    deviceType,
  };
}

export function LandingScreen({
  onContinueToApp,
}: {
  onContinueToApp: () => void;
}) {
  const [email, setEmail] = useState("");
  const [painPoint, setPainPoint] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [joined, setJoined] = useState(false);
  const [feedback, setFeedback] = useState<{
    tone: "info" | "success" | "error";
    message: string;
  } | null>(null);
  const analyticsContext = useMemo(() => getLandingContext(), []);
  const analyticsSessionId = useMemo(() => getWebSessionId(), []);
  const hasTrackedView = useRef(false);

  const customPainPointValue = useMemo(
    () =>
      painPointOptions.includes(painPoint as (typeof painPointOptions)[number]) ? "" : painPoint,
    [painPoint],
  );

  useEffect(() => {
    if (hasTrackedView.current || !isSupabaseConfigured) {
      return;
    }

    hasTrackedView.current = true;
    void createLandingEvent({
      eventName: "landing_view",
      sessionId: analyticsSessionId,
      source: analyticsContext.source,
      path: analyticsContext.path,
      referrer: analyticsContext.referrer,
      metadata: {
        campaign: analyticsContext.campaign || null,
        deviceType: analyticsContext.deviceType,
      },
    }).catch(() => undefined);
  }, [analyticsContext, analyticsSessionId]);

  async function trackEvent(
    eventName: string,
    overrides?: {
      painPoint?: string;
      metadata?: Record<string, unknown>;
    }
  ) {
    if (!isSupabaseConfigured) {
      return;
    }

    try {
      await createLandingEvent({
        eventName,
        sessionId: analyticsSessionId,
        source: analyticsContext.source,
        path: analyticsContext.path,
        referrer: analyticsContext.referrer,
        painPoint: overrides?.painPoint,
        metadata: {
          campaign: analyticsContext.campaign || null,
          deviceType: analyticsContext.deviceType,
          ...(overrides?.metadata ?? {}),
        },
      });
    } catch {
      // Analytics should never block the landing page flow.
    }
  }

  function showMessage(tone: "info" | "success" | "error", title: string, message: string) {
    setFeedback({ tone, message: `${title}: ${message}` });

    if (Platform.OS === "web") {
      return;
    }

    Alert.alert(title, message);
  }

  function jumpToWaitlist() {
    if (Platform.OS === "web" && typeof document !== "undefined") {
      document.getElementById("waitlist-card")?.scrollIntoView({ behavior: "smooth", block: "center" });
    }

    void trackEvent("cta_join_waitlist_click", {
      painPoint: painPoint || undefined,
      metadata: {
        location: "hero",
      },
    });
  }

  async function handleJoinWaitlist() {
    const normalizedEmail = email.trim().toLowerCase();
    setFeedback(null);
    await trackEvent("waitlist_submit_attempt", {
      painPoint: painPoint || undefined,
      metadata: {
        hasCustomNote: Boolean(customPainPointValue.trim()),
      },
    });

    if (!normalizedEmail) {
      jumpToWaitlist();
      showMessage("error", "Missing email", "Please enter your email to join the waitlist.");
      return;
    }

    try {
      setSubmitting(true);
      await createWaitlistSignup({
        email: normalizedEmail,
        market: "UK",
        source: analyticsContext.source,
        biggestPainPoint: painPoint,
        referrer: analyticsContext.referrer,
        deviceType: analyticsContext.deviceType,
        campaign: analyticsContext.campaign,
        note: customPainPointValue,
      });
      await trackEvent("waitlist_submit_success", {
        painPoint: painPoint || undefined,
        metadata: {
          deviceType: analyticsContext.deviceType,
        },
      });
      setJoined(true);
      setEmail("");
      setPainPoint("");
      showMessage("success", "You're in", `Thanks for joining the ${brand.name} waitlist.`);
    } catch (error) {
      const message = error instanceof Error ? error.message.toLowerCase() : "";
      await trackEvent("waitlist_submit_error", {
        painPoint: painPoint || undefined,
        metadata: {
          reason: message || "unknown_error",
        },
      });

      if (message.includes("duplicate") || message.includes("unique")) {
        showMessage("info", "Already joined", "That email is already on the waitlist.");
      } else if (message.includes("timed out")) {
        showMessage("error", "Unable to join", "The request timed out. Please try again in a moment.");
      } else {
        showMessage(
          "error",
          "Unable to join",
          error instanceof Error && error.message
            ? error.message
            : "Please try again in a moment."
        );
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Screen>
      <View style={styles.shell}>
        <View style={styles.page}>
        <SectionCard style={styles.heroCard}>
          <View style={styles.heroTopRow}>
            <View style={styles.statusPill}>
              <View style={styles.statusDot} />
              <Text style={styles.statusLabel}>Validation sprint live</Text>
            </View>
            <Text style={styles.marketTag}>UK-first finance MVP</Text>
          </View>

          <View style={styles.heroContent}>
            <View style={styles.heroCopy}>
              <View style={styles.brandHeader}>
                <BrandLockup size="sm" />
              </View>
              <Title>{brand.tagline}</Title>
              <Body>
                A sharper way to track subscriptions, recurring bills, and next-payment pressure
                before it hits your account.
              </Body>

              <View style={styles.heroActions}>
                <ActionButton
                  label="Join waitlist"
                  onPress={jumpToWaitlist}
                />
                <Pressable
                  onPress={() => {
                    void trackEvent("cta_open_preview_click", {
                      metadata: {
                        location: "hero",
                      },
                    });
                    onContinueToApp();
                  }}
                  style={styles.secondaryCta}
                >
                  <Text style={styles.secondaryCtaLabel}>Open app preview</Text>
                </Pressable>
                <View style={styles.trustRow}>
                  <View style={styles.trustPill}>
                    <Text style={styles.trustPillLabel}>No card required</Text>
                  </View>
                  <View style={styles.trustPill}>
                    <Text style={styles.trustPillLabel}>5-minute setup</Text>
                  </View>
                  <View style={styles.trustPill}>
                    <Text style={styles.trustPillLabel}>UK-first pricing view</Text>
                  </View>
                </View>
              </View>
            </View>

            <View style={styles.heroPanel}>
              <View style={styles.previewHeader}>
                <Text style={styles.previewHeaderText}>Live product angle</Text>
                <Text style={styles.previewMini}>Early access</Text>
              </View>
              <View style={styles.previewMetricCard}>
                <Text style={styles.previewMetricLabel}>Upcoming pressure</Text>
                <Text style={styles.previewMetricValue}>£111.99</Text>
                <Text style={styles.previewMetricHint}>2 renewals due in the next 7 days</Text>
              </View>
              <View style={styles.previewGrid}>
                <View style={styles.previewSmallCard}>
                  <Text style={styles.previewSmallValue}>5 min</Text>
                  <Text style={styles.previewSmallLabel}>Manual setup</Text>
                </View>
                <View style={styles.previewSmallCard}>
                  <Text style={styles.previewSmallValue}>1 view</Text>
                  <Text style={styles.previewSmallLabel}>Bills + subscriptions</Text>
                </View>
              </View>
            </View>
          </View>
        </SectionCard>

        <View style={styles.cardGrid}>
          <SectionCard style={styles.infoCard}>
            <Eyebrow>For real life</Eyebrow>
            <Text style={styles.cardTitle}>One dashboard for recurring money stress.</Text>
            <Body muted>
              See the next wave of charges, catch forgotten subscriptions, and stop monthly planning
              from turning into a spreadsheet ritual.
            </Body>
          </SectionCard>

          <SectionCard style={styles.infoCard}>
            <Eyebrow>Why people join</Eyebrow>
            <View style={styles.bulletStack}>
              <Text style={styles.bulletLine}>Signals upcoming charges before they surprise you.</Text>
              <Text style={styles.bulletLine}>Fits people who want calm visibility, not finance complexity.</Text>
              <Text style={styles.bulletLine}>Built around the way individual users actually budget month to month.</Text>
            </View>
          </SectionCard>
        </View>

        <View style={styles.metricsRow}>
          <SectionCard style={styles.metricCard}>
            <Text style={styles.metricValue}>UK</Text>
            <Body muted>GBP-first positioning for launch-market clarity.</Body>
          </SectionCard>
          <SectionCard style={styles.metricCard}>
            <Text style={styles.metricValue}>Cards</Text>
            <Body muted>Fast visual scan of upcoming bills, renewals, and risk.</Body>
          </SectionCard>
          <SectionCard style={styles.metricCard}>
            <Text style={styles.metricValue}>Waitlist</Text>
            <Body muted>Collect demand now while store setup is still pending.</Body>
          </SectionCard>
        </View>

        <View style={styles.cardGrid}>
          <SectionCard style={styles.infoCard}>
            <Eyebrow>Why join now</Eyebrow>
            <View style={styles.bulletStack}>
              <Text style={styles.bulletLine}>Get invited when private testing opens.</Text>
              <Text style={styles.bulletLine}>Help shape which reminders and money views ship first.</Text>
              <Text style={styles.bulletLine}>See launch updates before the public release queue.</Text>
            </View>
          </SectionCard>

          <SectionCard style={styles.infoCard}>
            <Eyebrow>Best fit</Eyebrow>
            <View style={styles.bulletStack}>
              <Text style={styles.bulletLine}>People juggling streaming, utilities, and recurring home costs.</Text>
              <Text style={styles.bulletLine}>Users who want fast clarity, not accounting software.</Text>
              <Text style={styles.bulletLine}>Anyone tired of spotting renewals only after the money is gone.</Text>
            </View>
          </SectionCard>
        </View>

        <SectionCard style={styles.formCard}>
          <View nativeID="waitlist-card" />
          <View style={styles.formHeader}>
            <View style={{ flex: 1 }}>
              <Eyebrow>Join the waitlist</Eyebrow>
              <Text style={styles.formTitle}>Get early access when {brand.name} opens up.</Text>
              <Body muted>
                We are validating demand before wider launch. No spam. Just launch updates, testing
                invites, and product progress.
              </Body>
            </View>
            <View style={styles.formBadge}>
              <Text style={styles.formBadgeText}>Launch cohort</Text>
            </View>
          </View>

          {feedback ? (
            <View
              style={[
                styles.feedbackBanner,
                feedback.tone === "success"
                  ? styles.feedbackSuccess
                  : feedback.tone === "error"
                    ? styles.feedbackError
                    : styles.feedbackInfo,
              ]}
            >
              <Text style={styles.feedbackText}>{feedback.message}</Text>
            </View>
          ) : null}

          <Field
            label="Email"
            value={email}
            onChangeText={setEmail}
            placeholder="you@example.com"
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <View style={styles.chipSection}>
            <Text style={styles.chipSectionLabel}>What frustrates you most?</Text>
            <View style={styles.chipWrap}>
              {painPointOptions.map((option) => (
                <Chip
                  key={option}
                  label={option}
                  active={painPoint === option}
                  onPress={() => setPainPoint((current) => (current === option ? "" : option))}
                />
              ))}
            </View>
          </View>

          <Field
            label="Other notes (optional)"
            value={customPainPointValue}
            onChangeText={setPainPoint}
            placeholder="Missed bills, subscription clutter, monthly planning stress..."
            multiline
          />

          <ActionButton
            label={submitting ? "Joining..." : joined ? "Joined waitlist" : "Join waitlist"}
            onPress={handleJoinWaitlist}
            disabled={submitting}
          />
        </SectionCard>

        <View style={styles.faqGrid}>
          <SectionCard style={styles.faqCard}>
            <Eyebrow>FAQ</Eyebrow>
            <Text style={styles.faqQuestion}>Is this replacing my bank?</Text>
            <Body muted>No. {brand.name} is a planning and visibility tool, not a bank or wallet.</Body>
          </SectionCard>
          <SectionCard style={styles.faqCard}>
            <Eyebrow>FAQ</Eyebrow>
            <Text style={styles.faqQuestion}>Will it work outside the UK?</Text>
            <Body muted>The first version is UK-first, then we can expand once demand is proven.</Body>
          </SectionCard>
          <SectionCard style={styles.faqCard}>
            <Eyebrow>FAQ</Eyebrow>
            <Text style={styles.faqQuestion}>Why join the waitlist?</Text>
            <Body muted>You’ll get launch updates, testing access, and early visibility into the product.</Body>
          </SectionCard>
        </View>
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  shell: {
    width: "100%",
    alignItems: "center",
  },
  page: {
    gap: 18,
    width: "100%",
    maxWidth: 1180,
  },
  heroCard: {
    borderWidth: 1,
    borderColor: "#2f5373",
    backgroundColor: "#0d1c2f",
    shadowColor: "#05101d",
    shadowOpacity: 0.35,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 16 },
  },
  heroTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
    flexWrap: "wrap",
  },
  statusPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: "#102944",
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 999,
    backgroundColor: palette.mint,
  },
  statusLabel: {
    color: palette.cream,
    fontWeight: "700",
    fontSize: 12,
  },
  marketTag: {
    color: palette.sky,
    fontWeight: "700",
    fontSize: 13,
  },
  heroContent: {
    flexDirection: "row",
    gap: 16,
    flexWrap: "wrap",
  },
  heroCopy: {
    flex: 1.35,
    minWidth: 280,
    gap: 14,
  },
  brandHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  heroActions: {
    gap: 12,
    marginTop: 8,
  },
  trustRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  trustPill: {
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: "#0b1b2e",
    borderWidth: 1,
    borderColor: "#264764",
  },
  trustPillLabel: {
    color: palette.ink,
    fontWeight: "700",
    fontSize: 12,
  },
  secondaryCta: {
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#355f82",
    paddingVertical: 15,
    alignItems: "center",
    backgroundColor: "#10233a",
  },
  secondaryCtaLabel: {
    color: palette.cream,
    fontSize: 15,
    fontWeight: "800",
  },
  heroPanel: {
    flex: 1,
    minWidth: 280,
    backgroundColor: "#081522",
    borderRadius: 24,
    padding: 16,
    gap: 12,
    borderWidth: 1,
    borderColor: "#23425d",
  },
  previewHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
  },
  previewHeaderText: {
    color: palette.cream,
    fontWeight: "800",
    fontSize: 14,
  },
  previewMini: {
    color: palette.slate,
    fontSize: 12,
    fontWeight: "700",
  },
  previewMetricCard: {
    backgroundColor: "#10233a",
    borderRadius: 20,
    padding: 18,
    gap: 6,
  },
  previewMetricLabel: {
    color: palette.mint,
    fontSize: 12,
    fontWeight: "800",
    textTransform: "uppercase",
    letterSpacing: 1.2,
  },
  previewMetricValue: {
    color: palette.cream,
    fontWeight: "900",
    fontSize: 36,
  },
  previewMetricHint: {
    color: palette.slate,
    fontSize: 14,
  },
  previewGrid: {
    flexDirection: "row",
    gap: 12,
    flexWrap: "wrap",
  },
  previewSmallCard: {
    flex: 1,
    minWidth: 120,
    backgroundColor: "#0d1c2f",
    borderRadius: 18,
    padding: 14,
    gap: 4,
    borderWidth: 1,
    borderColor: "#1d3852",
  },
  previewSmallValue: {
    color: palette.cream,
    fontWeight: "900",
    fontSize: 24,
  },
  previewSmallLabel: {
    color: palette.slate,
    fontSize: 13,
    lineHeight: 18,
  },
  cardGrid: {
    flexDirection: "row",
    gap: 16,
    flexWrap: "wrap",
  },
  infoCard: {
    flex: 1,
    minWidth: 280,
    borderWidth: 1,
    borderColor: "#1e3a53",
  },
  cardTitle: {
    color: palette.cream,
    fontSize: 24,
    fontWeight: "800",
    lineHeight: 30,
  },
  bulletStack: {
    gap: 12,
  },
  bulletLine: {
    color: palette.ink,
    fontSize: 15,
    lineHeight: 22,
  },
  metricsRow: {
    flexDirection: "row",
    gap: 16,
    flexWrap: "wrap",
  },
  metricCard: {
    flex: 1,
    minWidth: 200,
    borderWidth: 1,
    borderColor: "#1e3a53",
  },
  metricValue: {
    color: palette.cream,
    fontSize: 28,
    fontWeight: "900",
  },
  formCard: {
    borderWidth: 1,
    borderColor: "#335774",
    backgroundColor: "#0c1a2b",
  },
  formHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 16,
    flexWrap: "wrap",
    alignItems: "flex-start",
  },
  formTitle: {
    color: palette.cream,
    fontSize: 24,
    fontWeight: "800",
    lineHeight: 30,
    marginBottom: 6,
  },
  formBadge: {
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: "#17324f",
  },
  formBadgeText: {
    color: palette.cream,
    fontWeight: "800",
    fontSize: 12,
  },
  feedbackBanner: {
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1,
  },
  feedbackInfo: {
    backgroundColor: "#14314f",
    borderColor: "#365f7d",
  },
  feedbackSuccess: {
    backgroundColor: "#0f2f28",
    borderColor: "#2f8c74",
  },
  feedbackError: {
    backgroundColor: "#35191d",
    borderColor: "#8f4a53",
  },
  feedbackText: {
    color: palette.cream,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "600",
  },
  chipSection: {
    gap: 10,
  },
  chipSectionLabel: {
    color: palette.cream,
    fontSize: 13,
    fontWeight: "700",
  },
  chipWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  faqGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 16,
  },
  faqCard: {
    flex: 1,
    minWidth: 220,
    borderWidth: 1,
    borderColor: "#1e3a53",
  },
  faqQuestion: {
    color: palette.cream,
    fontSize: 18,
    fontWeight: "800",
    lineHeight: 24,
  },
});
