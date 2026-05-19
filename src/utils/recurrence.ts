import {
  addDays,
  addMonths,
  addWeeks,
  addYears,
  differenceInCalendarDays,
  endOfMonth,
  format,
  isAfter,
  isBefore,
  isValid,
  isSameDay,
  parseISO,
  startOfDay,
  startOfMonth,
} from "date-fns";

import { DashboardInsight, RecurringFrequency, RecurringItem } from "../types";

export function advanceDate(dateIso: string, frequency: RecurringFrequency) {
  const date = parseISO(dateIso);

  switch (frequency) {
    case "weekly":
      return addWeeks(date, 1);
    case "monthly":
      return addMonths(date, 1);
    case "quarterly":
      return addMonths(date, 3);
    case "yearly":
      return addYears(date, 1);
  }
}

export function ensureFutureDueDate(item: RecurringItem, reference = new Date()) {
  let current = parseISO(item.nextDueDate);
  const now = startOfDay(reference);

  if (!isValid(current)) {
    current = now;
  }

  while (isBefore(current, now) && !isSameDay(current, now)) {
    current = advanceDate(current.toISOString(), item.frequency);
  }

  return {
    ...item,
    nextDueDate: format(current, "yyyy-MM-dd"),
  };
}

export function normalizeRecurringItems(items: RecurringItem[], reference = new Date()) {
  return items.map((item) => ensureFutureDueDate(item, reference));
}

export function getMonthlyEquivalent(item: RecurringItem) {
  switch (item.frequency) {
    case "weekly":
      return (item.amount * 52) / 12;
    case "monthly":
      return item.amount;
    case "quarterly":
      return item.amount / 3;
    case "yearly":
      return item.amount / 12;
  }
}

export function getUpcomingItems(items: RecurringItem[], days = 7) {
  const today = startOfDay(new Date());
  const limit = addDays(today, days);

  return items
    .map((item) => ensureFutureDueDate(item, today))
    .filter((item) => {
      const due = parseISO(item.nextDueDate);
      return (
        (isAfter(due, today) || isSameDay(due, today)) &&
        (isBefore(due, limit) || isSameDay(due, limit))
      );
    })
    .sort((left, right) => left.nextDueDate.localeCompare(right.nextDueDate));
}

export function buildDashboardInsight(items: RecurringItem[]): DashboardInsight {
  const normalized = items.map((item) => ensureFutureDueDate(item));
  const dueSoon = getUpcomingItems(normalized, 7);
  const monthStart = startOfMonth(new Date());
  const monthEnd = endOfMonth(new Date());
  const renewalsThisMonth = normalized.filter((item) => {
    const due = parseISO(item.nextDueDate);
    return (
      (isAfter(due, monthStart) || isSameDay(due, monthStart)) &&
      (isBefore(due, monthEnd) || isSameDay(due, monthEnd))
    );
  }).length;

  return {
    totalDueNext7Days: dueSoon.reduce((sum, item) => sum + item.amount, 0),
    activeMonthlySpend: normalized.reduce((sum, item) => sum + getMonthlyEquivalent(item), 0),
    renewalsThisMonth,
    nextPayment: dueSoon[0],
    dueSoon,
  };
}

export function getDaysUntilDue(dateIso: string) {
  const parsed = parseISO(dateIso);

  if (!isValid(parsed)) {
    return Number.POSITIVE_INFINITY;
  }

  return differenceInCalendarDays(parsed, startOfDay(new Date()));
}

export function getDueLabel(dateIso: string) {
  const daysUntilDue = getDaysUntilDue(dateIso);

  if (!Number.isFinite(daysUntilDue)) {
    return "date unavailable";
  }

  if (daysUntilDue === 0) {
    return "due today";
  }

  if (daysUntilDue === 1) {
    return "due tomorrow";
  }

  if (daysUntilDue > 1) {
    return `due in ${daysUntilDue} days`;
  }

  if (daysUntilDue === -1) {
    return "1 day overdue";
  }

  return `${Math.abs(daysUntilDue)} days overdue`;
}

export function getReminderLeadTimeLabel(leadTime: number) {
  if (leadTime === 0) {
    return "Same day";
  }

  if (leadTime === 1) {
    return "1 day before";
  }

  return `${leadTime} days before`;
}

export function formatMoney(amount: number, currency: "GBP" = "GBP") {
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function getFrequencyLabel(frequency: RecurringFrequency) {
  switch (frequency) {
    case "weekly":
      return "Weekly";
    case "monthly":
      return "Monthly";
    case "quarterly":
      return "Quarterly";
    case "yearly":
      return "Yearly";
  }
}

export function isValidIsoDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const parsed = parseISO(value);
  return isValid(parsed) && format(parsed, "yyyy-MM-dd") === value;
}
