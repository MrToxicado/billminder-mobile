import React, { useEffect, useState } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";

import { Body, Chip, Eyebrow, Screen, SectionCard, Title } from "../components/ui";
import { palette } from "../constants/theme";
import { getWaitlistInsights } from "../services/supabase";
import { useApp } from "../services/AppProvider";
import { WaitlistInsights } from "../types";
import { isOwnerEmail } from "../utils/admin";

export function WaitlistInsightsScreen() {
  const { user } = useApp();
  const [loading, setLoading] = useState(true);
  const [insights, setInsights] = useState<WaitlistInsights | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [range, setRange] = useState<"today" | "7d" | "30d" | "all">("30d");
  const allowed = isOwnerEmail(user?.email);

  useEffect(() => {
    if (!allowed) {
      setLoading(false);
      setError("Only the owner account can view waitlist insights.");
      return;
    }

    let mounted = true;

    async function load() {
      try {
        setLoading(true);
        setError(null);
        const next = await getWaitlistInsights(range);

        if (!mounted) {
          return;
        }

        setInsights(next);
      } catch (loadError) {
        if (!mounted) {
          return;
        }

        setError(loadError instanceof Error ? loadError.message : "Unable to load waitlist insights.");
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    load();

    return () => {
      mounted = false;
    };
  }, [allowed, range]);

  return (
    <Screen>
      <View style={{ gap: 18 }}>
        <View style={{ gap: 6 }}>
          <Eyebrow>Validation insights</Eyebrow>
          <Title>Waitlist and landing signals.</Title>
          <Body muted>Use this view to spot traction before spending more on release infrastructure.</Body>
        </View>

        <SectionCard>
          <Eyebrow>Date range</Eyebrow>
          <View style={styles.filterRow}>
            <Chip label="Today" active={range === "today"} onPress={() => setRange("today")} />
            <Chip label="Last 7 days" active={range === "7d"} onPress={() => setRange("7d")} />
            <Chip label="Last 30 days" active={range === "30d"} onPress={() => setRange("30d")} />
            <Chip label="All time" active={range === "all"} onPress={() => setRange("all")} />
          </View>
        </SectionCard>

        {loading ? (
          <SectionCard style={styles.centerCard}>
            <ActivityIndicator color={palette.sky} size="large" />
            <Body muted>Loading waitlist insights...</Body>
          </SectionCard>
        ) : error ? (
          <SectionCard style={styles.errorCard}>
            <Eyebrow>Unable to load</Eyebrow>
            <Body>{error}</Body>
          </SectionCard>
        ) : insights ? (
          <>
            <View style={styles.metricsRow}>
              <SectionCard style={styles.metricCard}>
                <Eyebrow>Total waitlist joins</Eyebrow>
                <Text style={styles.metricValue}>{insights.totalSignups}</Text>
              </SectionCard>
              <SectionCard style={styles.metricCard}>
                <Eyebrow>Joined today</Eyebrow>
                <Text style={styles.metricValue}>{insights.todaySignups}</Text>
              </SectionCard>
              <SectionCard style={styles.metricCard}>
                <Eyebrow>Tracked landing actions</Eyebrow>
                <Text style={styles.metricValue}>{insights.conversionEvents}</Text>
              </SectionCard>
            </View>

            <SectionCard>
              <Eyebrow>Funnel snapshot</Eyebrow>
              <View style={styles.funnelGrid}>
                <View style={styles.funnelCell}>
                  <Text style={styles.funnelValue}>{insights.landingViews}</Text>
                  <Body muted>Landing views</Body>
                </View>
                <View style={styles.funnelCell}>
                  <Text style={styles.funnelValue}>{insights.previewClicks}</Text>
                  <Body muted>Preview clicks</Body>
                </View>
                <View style={styles.funnelCell}>
                  <Text style={styles.funnelValue}>{insights.waitlistClicks}</Text>
                  <Body muted>Waitlist CTA clicks</Body>
                </View>
                <View style={styles.funnelCell}>
                  <Text style={styles.funnelValue}>{insights.waitlistSubmitSuccesses}</Text>
                  <Body muted>Successful joins</Body>
                </View>
              </View>
              <View style={styles.rateRow}>
                <View style={styles.rateCard}>
                  <Text style={styles.rateValue}>{insights.signupConversionRate}%</Text>
                  <Body muted>Landing view to waitlist join rate</Body>
                </View>
                <View style={styles.rateCard}>
                  <Text style={styles.rateValue}>{insights.previewClickRate}%</Text>
                  <Body muted>Landing view to preview click rate</Body>
                </View>
              </View>
              <Body muted>
                Submit attempts tracked: {insights.waitlistSubmitAttempts}
              </Body>
            </SectionCard>

            <View style={styles.metricsRow}>
              <SectionCard style={styles.listCard}>
                <Eyebrow>Top pain points</Eyebrow>
                {insights.topPainPoints.length ? (
                  insights.topPainPoints.map((item) => (
                    <View key={item.label} style={styles.listRow}>
                      <Text style={styles.listLabel}>{item.label}</Text>
                      <Text style={styles.listCount}>{item.count}</Text>
                    </View>
                  ))
                ) : (
                  <Body muted>No pain-point data yet.</Body>
                )}
              </SectionCard>

              <SectionCard style={styles.listCard}>
                <Eyebrow>Top sources</Eyebrow>
                {insights.topSources.length ? (
                  insights.topSources.map((item) => (
                    <View key={item.label} style={styles.listRow}>
                      <Text style={styles.listLabel}>{item.label}</Text>
                      <Text style={styles.listCount}>{item.count}</Text>
                    </View>
                  ))
                ) : (
                  <Body muted>No source data yet.</Body>
                )}
              </SectionCard>

              <SectionCard style={styles.listCard}>
                <Eyebrow>Top campaigns</Eyebrow>
                {insights.topCampaigns.length ? (
                  insights.topCampaigns.map((item) => (
                    <View key={item.label} style={styles.listRow}>
                      <Text style={styles.listLabel}>{item.label}</Text>
                      <Text style={styles.listCount}>{item.count}</Text>
                    </View>
                  ))
                ) : (
                  <Body muted>No campaign data yet.</Body>
                )}
              </SectionCard>
            </View>

            <SectionCard>
              <Eyebrow>Recent waitlist joins</Eyebrow>
              {insights.recentSignups.length ? (
                insights.recentSignups.map((signup) => (
                  <View key={signup.id} style={styles.signupRow}>
                    <View style={{ flex: 1, gap: 4 }}>
                      <Text style={styles.signupEmail}>{signup.email}</Text>
                      <Body muted>
                        {signup.biggestPainPoint || "No pain point selected"} • {signup.source}
                      </Body>
                    </View>
                    <Text style={styles.signupDate}>
                      {new Date(signup.createdAt).toLocaleDateString()}
                    </Text>
                  </View>
                ))
              ) : (
                <Body muted>No waitlist joins yet.</Body>
              )}
            </SectionCard>
          </>
        ) : null}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  centerCard: {
    alignItems: "center",
    justifyContent: "center",
    minHeight: 180,
  },
  errorCard: {
    borderWidth: 1,
    borderColor: "#8f4a53",
    backgroundColor: "#35191d",
  },
  metricsRow: {
    flexDirection: "row",
    gap: 12,
    flexWrap: "wrap",
  },
  filterRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  funnelGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  funnelCell: {
    flex: 1,
    minWidth: 150,
    backgroundColor: "#0d1b2d",
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 4,
    borderWidth: 1,
    borderColor: "#1d3852",
  },
  funnelValue: {
    color: palette.cream,
    fontSize: 24,
    fontWeight: "900",
  },
  metricCard: {
    flex: 1,
    minWidth: 180,
  },
  metricValue: {
    color: palette.cream,
    fontSize: 28,
    fontWeight: "900",
  },
  listCard: {
    flex: 1,
    minWidth: 260,
  },
  rateRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  rateCard: {
    flex: 1,
    minWidth: 220,
    backgroundColor: "#0d1b2d",
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 4,
    borderWidth: 1,
    borderColor: "#1d3852",
  },
  rateValue: {
    color: palette.mint,
    fontSize: 26,
    fontWeight: "900",
  },
  listRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: "#1d3852",
  },
  listLabel: {
    flex: 1,
    color: palette.ink,
    fontSize: 15,
    lineHeight: 21,
  },
  listCount: {
    color: palette.cream,
    fontWeight: "900",
    fontSize: 16,
  },
  signupRow: {
    flexDirection: "row",
    gap: 12,
    alignItems: "center",
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: "#1d3852",
  },
  signupEmail: {
    color: palette.cream,
    fontWeight: "800",
    fontSize: 16,
  },
  signupDate: {
    color: palette.slate,
    fontSize: 13,
    fontWeight: "700",
  },
});
