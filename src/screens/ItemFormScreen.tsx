import React, { useMemo, useState } from "react";
import { Alert, StyleSheet, Text, View } from "react-native";

import { recurringCategories } from "../constants/theme";
import { useApp } from "../services/AppProvider";
import { RecurringFrequency, RecurringItem, ReminderLeadTime } from "../types";
import {
  formatMoney,
  getDueLabel,
  getReminderLeadTimeLabel,
  isValidIsoDate,
} from "../utils/recurrence";
import { ActionButton, Body, Chip, Eyebrow, Field, Screen, SectionCard, Title } from "../components/ui";
import { palette } from "../constants/theme";

const frequencies: RecurringFrequency[] = ["weekly", "monthly", "quarterly", "yearly"];
const reminderChoices: ReminderLeadTime[] = [0, 1, 3];

export function ItemFormScreen({
  itemId,
  onDone,
}: {
  itemId?: string;
  onDone: () => void;
}) {
  const { addItem, entitlement, items, updateItem } = useApp();
  const current = useMemo<RecurringItem | undefined>(
    () => items.find((entry) => entry.id === itemId),
    [itemId, items]
  );
  const [name, setName] = useState(current?.name ?? "");
  const [providerName, setProviderName] = useState(current?.providerName ?? "");
  const [amount, setAmount] = useState(current ? String(current.amount) : "");
  const [category, setCategory] = useState(current?.category ?? "Streaming");
  const [frequency, setFrequency] = useState<RecurringFrequency>(current?.frequency ?? "monthly");
  const [nextDueDate, setNextDueDate] = useState(current?.nextDueDate ?? "2026-05-01");
  const [notes, setNotes] = useState(current?.notes ?? "");
  const [kind, setKind] = useState<"subscription" | "bill">(current?.kind ?? "subscription");
  const [reminderLeadTimes, setReminderLeadTimes] = useState<ReminderLeadTime[]>(
    current?.reminderLeadTimes ?? [1]
  );
  const previewAmount = Number(amount);

  function toggleReminder(option: ReminderLeadTime) {
    if (!entitlement.isPremium && reminderLeadTimes.includes(option) && reminderLeadTimes.length === 1) {
      return;
    }

    const next = reminderLeadTimes.includes(option)
      ? reminderLeadTimes.filter((entry) => entry !== option)
      : [...reminderLeadTimes, option].sort();

    if (!entitlement.isPremium && next.length > 1) {
      Alert.alert("Premium feature", "Multiple reminder timings are part of premium.");
      return;
    }

    setReminderLeadTimes(next.length ? next : [1]);
  }

  async function handleSave() {
    if (!name.trim() || !amount.trim() || !nextDueDate.trim()) {
      Alert.alert("Missing details", "Please fill in the item name, amount, and next due date.");
      return;
    }

    const payload = {
      name: name.trim(),
      providerName: providerName.trim() || undefined,
      amount: Number(amount),
      currency: "GBP" as const,
      category,
      frequency,
      nextDueDate,
      reminderLeadTimes,
      notes: notes.trim() || undefined,
      kind,
    };

    if (Number.isNaN(payload.amount) || payload.amount <= 0) {
      Alert.alert("Invalid amount", "Use a positive GBP amount.");
      return;
    }

    if (!isValidIsoDate(payload.nextDueDate)) {
      Alert.alert("Invalid date", "Use the date format YYYY-MM-DD, for example 2026-05-01.");
      return;
    }

    try {
      if (current) {
        await updateItem(current.id, payload);
        onDone();
        return;
      }

      const result = await addItem(payload);
      if (!result.ok) {
        Alert.alert("Upgrade required", result.reason ?? "You reached the free plan item limit.");
        return;
      }
      onDone();
    } catch (error) {
      Alert.alert("Save failed", "We could not save this recurring item. Please try again.");
    }
  }

  return (
    <Screen>
      <View style={{ gap: 16 }}>
        <Title>{current ? "Edit recurring item" : "Add recurring item"}</Title>
        <SectionCard style={styles.previewCard}>
          <Eyebrow>Preview</Eyebrow>
          <Text style={styles.previewTitle}>{name.trim() || "Your recurring item"}</Text>
          <Body>
            {Number.isFinite(previewAmount) && previewAmount > 0
              ? `${formatMoney(previewAmount)} • ${kind} • ${frequency}`
              : `${kind} • ${frequency}`}
          </Body>
          <Body muted>
            {isValidIsoDate(nextDueDate)
              ? `${getDueLabel(nextDueDate)} with ${reminderLeadTimes
                  .map(getReminderLeadTimeLabel)
                  .join(" + ")}`
              : "Choose a valid date to see how this will appear in your dashboard."}
          </Body>
        </SectionCard>
        <SectionCard>
          <View style={{ gap: 14 }}>
            <Field label="Name" value={name} onChangeText={setName} placeholder="Spotify" />
            <Field
              label="Provider"
              value={providerName}
              onChangeText={setProviderName}
              placeholder="Optional merchant"
            />
            <Field
              label="Amount in GBP"
              value={amount}
              onChangeText={setAmount}
              keyboardType="numeric"
              placeholder="12.99"
            />
            <Field
              label="Next due date"
              value={nextDueDate}
              onChangeText={setNextDueDate}
              placeholder="YYYY-MM-DD"
            />
            <Field label="Notes" value={notes} onChangeText={setNotes} multiline />
          </View>
        </SectionCard>

        <SectionCard>
          <Body>Type</Body>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
            {(["subscription", "bill"] as const).map((option) => (
              <Chip
                key={option}
                active={kind === option}
                label={option}
                onPress={() => setKind(option)}
              />
            ))}
          </View>
        </SectionCard>

        <SectionCard>
          <Body>Frequency</Body>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
            {frequencies.map((option) => (
              <Chip
                key={option}
                active={frequency === option}
                label={option}
                onPress={() => setFrequency(option)}
              />
            ))}
          </View>
        </SectionCard>

        <SectionCard>
          <Body>Category</Body>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
            {recurringCategories.map((option) => (
              <Chip
                key={option}
                active={category === option}
                label={option}
                onPress={() => setCategory(option)}
              />
            ))}
          </View>
        </SectionCard>

        <SectionCard>
          <Body>Reminder lead times</Body>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
            {reminderChoices.map((option) => (
              <Chip
                key={option}
                active={reminderLeadTimes.includes(option)}
                label={option === 0 ? "Same day" : `${option} day${option > 1 ? "s" : ""}`}
                onPress={() => toggleReminder(option)}
              />
            ))}
          </View>
          {!entitlement.isPremium ? (
            <Text style={{ color: "#8ca1b8" }}>Free users can keep one reminder timing per item.</Text>
          ) : null}
          <Body muted>
            These alerts are scheduled from your next due date, so you know exactly when BillMinder will remind you.
          </Body>
        </SectionCard>

        <ActionButton label={current ? "Save changes" : "Add item"} onPress={handleSave} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  previewCard: {
    borderWidth: 1,
    borderColor: "#254561",
  },
  previewTitle: {
    color: palette.cream,
    fontSize: 22,
    fontWeight: "800",
  },
});
