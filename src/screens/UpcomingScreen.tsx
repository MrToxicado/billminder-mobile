import React from "react";
import { Alert, Pressable, Text, View } from "react-native";

import { Body, Eyebrow, Screen, SectionCard, Title } from "../components/ui";
import { useApp } from "../services/AppProvider";
import {
  formatMoney,
  getDueLabel,
  getFrequencyLabel,
  getReminderLeadTimeLabel,
  normalizeRecurringItems,
} from "../utils/recurrence";

export function UpcomingScreen({
  onEdit,
}: {
  onEdit: (id: string) => void;
}) {
  const { deleteItem, items, presentationMode } = useApp();
  const sorted = normalizeRecurringItems(items).sort((a, b) =>
    a.nextDueDate.localeCompare(b.nextDueDate)
  );

  return (
    <Screen>
      <View style={{ gap: 16 }}>
        <View style={{ gap: 6 }}>
          <Eyebrow>Upcoming</Eyebrow>
          <Title>Every recurring payment in one list.</Title>
        </View>

        {!sorted.length ? (
          <SectionCard>
            <View style={{ gap: 8 }}>
              <Body muted>No recurring items yet.</Body>
              <Body muted>This list will become your clean scan of every bill, subscription, due date, and reminder timing once you add the first item.</Body>
            </View>
          </SectionCard>
        ) : null}

        {sorted.map((item) => (
          <SectionCard key={item.id}>
            <View style={{ gap: 6 }}>
              <Text style={{ color: "#f5f1e8", fontSize: 18, fontWeight: "800" }}>{item.name}</Text>
              <Body muted>
                {item.kind} • {item.category} • {getFrequencyLabel(item.frequency)}
              </Body>
              <Body>{formatMoney(item.amount)} • {getDueLabel(item.nextDueDate)}</Body>
              <Body muted>
                Reminder: {getReminderLeadTimeLabel(item.reminderLeadTimes[0] ?? 1)}
                {item.reminderLeadTimes.length > 1
                  ? ` + ${item.reminderLeadTimes.length - 1} more timing${
                      item.reminderLeadTimes.length > 2 ? "s" : ""
                    }`
                  : ""}
              </Body>
            </View>
            {!presentationMode ? (
              <View style={{ flexDirection: "row", gap: 12 }}>
                <Pressable onPress={() => onEdit(item.id)}>
                  <Text style={{ color: "#5fc1ff", fontWeight: "800" }}>Edit</Text>
                </Pressable>
                <Pressable
                  onPress={() =>
                    Alert.alert("Delete item", `Remove ${item.name}?`, [
                      { text: "Cancel", style: "cancel" },
                      { text: "Delete", style: "destructive", onPress: () => deleteItem(item.id) },
                    ])
                  }
                >
                  <Text style={{ color: "#ff8576", fontWeight: "800" }}>Delete</Text>
                </Pressable>
              </View>
            ) : null}
          </SectionCard>
        ))}
      </View>
    </Screen>
  );
}
