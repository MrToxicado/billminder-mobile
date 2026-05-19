import React from "react";
import { View, Text } from "react-native";

import { Body, Eyebrow, Screen, SectionCard, Title } from "../components/ui";
import { useApp, useDashboard } from "../services/AppProvider";
import {
  formatMoney,
  getDueLabel,
  getDaysUntilDue,
  normalizeRecurringItems,
} from "../utils/recurrence";

export function InsightsScreen({
  onOpenPaywall,
}: {
  onOpenPaywall: () => void;
}) {
  const { entitlement, items } = useApp();
  const insight = useDashboard();

  const soonRenewals = normalizeRecurringItems(items)
    .filter((item) => {
      const daysUntilDue = getDaysUntilDue(item.nextDueDate);
      return daysUntilDue >= 0 && daysUntilDue <= 30;
    })
    .sort((a, b) => a.nextDueDate.localeCompare(b.nextDueDate))
    .slice(0, entitlement.isPremium ? 10 : 3);

  return (
    <Screen>
      <View style={{ gap: 16 }}>
        <View style={{ gap: 6 }}>
          <Eyebrow>Insights</Eyebrow>
          <Title>See the pressure before it hits.</Title>
        </View>

        <SectionCard>
          <Eyebrow>Forecast</Eyebrow>
          <Body>Expected recurring spend this month: {formatMoney(insight.activeMonthlySpend)}</Body>
          <Body muted>
            Use this as your fixed-cost baseline before savings and variable spending.
          </Body>
        </SectionCard>

        <SectionCard>
          <Eyebrow>Reminder confidence</Eyebrow>
          <Body>
            BillMinder keeps the renewal list aligned to the next valid due date, so older items do not quietly drift into the past.
          </Body>
          <Body muted>
            If something is shown here, it is meant to be actionable now, not stale historical noise.
          </Body>
        </SectionCard>

        <SectionCard>
          <Eyebrow>Renewing in 30 days</Eyebrow>
          {soonRenewals.length ? (
            soonRenewals.map((item) => (
              <Text key={item.id} style={{ color: "#f5f1e8", paddingVertical: 6, fontWeight: "700" }}>
                {item.name} • {formatMoney(item.amount)} • {getDueLabel(item.nextDueDate)}
              </Text>
            ))
          ) : (
            <View style={{ gap: 8 }}>
              <Body muted>No renewals in the next 30 days.</Body>
              <Body muted>Add more recurring items to make this screen useful for monthly planning and renewal decisions.</Body>
            </View>
          )}
          {!entitlement.isPremium ? (
            <Text onPress={onOpenPaywall} style={{ color: "#f7d57a", fontWeight: "800", marginTop: 10 }}>
              Upgrade to unlock the full renewal list and deeper planning visibility
            </Text>
          ) : null}
        </SectionCard>
      </View>
    </Screen>
  );
}
