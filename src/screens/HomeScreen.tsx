import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { brand } from "../constants/brand";
import { palette } from "../constants/theme";
import { useApp, useDashboard } from "../services/AppProvider";
import {
  formatMoney,
  getDueLabel,
  getFrequencyLabel,
  getReminderLeadTimeLabel,
} from "../utils/recurrence";
import { Body, Eyebrow, Screen, SectionCard, Title } from "../components/ui";

export function HomeScreen({
  onAddItem,
  onOpenPaywall,
}: {
  onAddItem: () => void;
  onOpenPaywall: () => void;
}) {
  const { user, entitlement } = useApp();
  const insight = useDashboard();

  return (
    <Screen>
      <View style={{ gap: 18 }}>
        <View style={{ gap: 6 }}>
          <Eyebrow>Dashboard</Eyebrow>
          <Title>Good evening, {user?.fullName.split(" ")[0] ?? "there"}.</Title>
          <Body muted>Keep the next seven days under control and avoid surprise renewals.</Body>
        </View>

        <SectionCard>
          <Eyebrow>Total due in next 7 days</Eyebrow>
          <Text style={styles.heroAmount}>{formatMoney(insight.totalDueNext7Days)}</Text>
          <Body muted>
            {insight.nextPayment
              ? `${insight.nextPayment.name} is ${getDueLabel(insight.nextPayment.nextDueDate)}.`
              : "No upcoming charges right now."}
          </Body>
        </SectionCard>

        <View style={styles.metricsRow}>
          <SectionCard style={styles.metricCard}>
            <Eyebrow>Monthly load</Eyebrow>
            <Text style={styles.metricValue}>{formatMoney(insight.activeMonthlySpend)}</Text>
          </SectionCard>
          <SectionCard style={styles.metricCard}>
            <Eyebrow>Renewals</Eyebrow>
            <Text style={styles.metricValue}>{insight.renewalsThisMonth}</Text>
          </SectionCard>
        </View>

        <SectionCard style={styles.trustCard}>
          <Eyebrow>Reminder trust</Eyebrow>
          <Body>
            {insight.nextPayment
              ? `Your next alert is set for ${getReminderLeadTimeLabel(
                  insight.nextPayment.reminderLeadTimes[0] ?? 1
                )} on ${insight.nextPayment.name}.`
              : "Add your first recurring item to start receiving reminder coverage."}
          </Body>
          <Body muted>
            {brand.name} schedules reminders from the next due date you choose, so the countdown always matches the payment on screen.
          </Body>
        </SectionCard>

        <SectionCard>
          <View style={styles.sectionHeader}>
            <View>
              <Eyebrow>Due soon</Eyebrow>
              <Body muted>Upcoming recurring payments and reminders</Body>
            </View>
            <Pressable onPress={onAddItem}>
              <Text style={styles.addLink}>+ Add</Text>
            </Pressable>
          </View>

          {insight.dueSoon.length ? (
            insight.dueSoon.map((item) => (
              <View key={item.id} style={styles.itemRow}>
                <View style={{ flex: 1, gap: 3 }}>
                  <Text style={styles.itemTitle}>{item.name}</Text>
                  <Body muted>
                    {item.category} • {getFrequencyLabel(item.frequency)} • {getDueLabel(item.nextDueDate)}
                  </Body>
                </View>
                <Text style={styles.itemAmount}>{formatMoney(item.amount)}</Text>
              </View>
            ))
          ) : (
            <View style={styles.emptyState}>
              <Body muted>No items due this week.</Body>
              <Body muted>Add your first recurring item to unlock the live 7-day pressure view, reminder coverage, and monthly load tracking.</Body>
              <Pressable onPress={onAddItem} style={styles.inlineCta}>
                <Text style={styles.inlineCtaLabel}>Add your first recurring item</Text>
              </Pressable>
            </View>
          )}
        </SectionCard>

        {!entitlement.isPremium ? (
          <SectionCard style={{ borderWidth: 1, borderColor: "#365f7d" }}>
            <Eyebrow>Premium</Eyebrow>
            <Body>
              Unlock unlimited items, more reminder timings, and renewal forecasting.
            </Body>
            <Pressable onPress={onOpenPaywall} style={styles.paywallCta}>
              <Text style={styles.paywallLabel}>Start free trial</Text>
            </Pressable>
          </SectionCard>
        ) : null}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  heroAmount: {
    color: palette.cream,
    fontSize: 42,
    fontWeight: "900",
  },
  metricsRow: {
    flexDirection: "row",
    gap: 12,
  },
  trustCard: {
    borderWidth: 1,
    borderColor: "#21415e",
  },
  metricCard: {
    flex: 1,
  },
  metricValue: {
    color: palette.cream,
    fontSize: 24,
    fontWeight: "800",
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  addLink: {
    color: palette.sky,
    fontWeight: "800",
  },
  itemRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: "#1d3852",
  },
  itemTitle: {
    color: palette.cream,
    fontSize: 16,
    fontWeight: "700",
  },
  itemAmount: {
    color: palette.cream,
    fontSize: 16,
    fontWeight: "800",
  },
  paywallCta: {
    marginTop: 8,
    backgroundColor: palette.gold,
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: "center",
  },
  paywallLabel: {
    color: palette.night,
    fontWeight: "900",
  },
  emptyState: {
    gap: 10,
    paddingTop: 6,
  },
  inlineCta: {
    alignSelf: "flex-start",
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: "#14314f",
    borderWidth: 1,
    borderColor: "#365f7d",
  },
  inlineCtaLabel: {
    color: palette.cream,
    fontWeight: "800",
  },
});
