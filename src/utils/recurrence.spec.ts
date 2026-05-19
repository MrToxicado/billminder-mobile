import * as assert from "node:assert/strict";
import { test } from "node:test";

import { buildDashboardInsight, ensureFutureDueDate, getMonthlyEquivalent } from "./recurrence";
import { RecurringItem } from "../types";

const baseItem: RecurringItem = {
  id: "one",
  userId: "user",
  name: "Spotify",
  amount: 12,
  currency: "GBP",
  category: "Streaming",
  frequency: "monthly",
  nextDueDate: "2026-01-01",
  reminderLeadTimes: [1],
  kind: "subscription",
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
};

test("advances a past due date into the future", () => {
  const item = ensureFutureDueDate(baseItem, new Date("2026-04-22T00:00:00.000Z"));
  assert.equal(item.nextDueDate >= "2026-04-22", true);
});

test("normalizes yearly payments to monthly spend", () => {
  assert.equal(
    getMonthlyEquivalent({
      ...baseItem,
      amount: 120,
      frequency: "yearly",
    }),
    10
  );
});

test("builds dashboard metrics from items", () => {
  const insight = buildDashboardInsight([
    {
      ...baseItem,
      nextDueDate: "2099-05-01",
    },
  ]);
  assert.equal(insight.activeMonthlySpend, 12);
  assert.equal(insight.renewalsThisMonth >= 0, true);
});
