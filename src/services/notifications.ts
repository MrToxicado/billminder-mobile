import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import { isAfter, set, subDays } from "date-fns";

import { RecurringItem } from "../types";

export async function ensureNotificationPermission() {
  if (!Device.isDevice) {
    return false;
  }

  const current = await Notifications.getPermissionsAsync();
  let status = current.status;

  if (status !== "granted") {
    const requested = await Notifications.requestPermissionsAsync();
    status = requested.status;
  }

  return status === "granted";
}

export async function rescheduleItemNotifications(item: RecurringItem) {
  if (!(await ensureNotificationPermission())) {
    return [];
  }

  if (item.notificationIds?.length) {
    await Promise.all(
      item.notificationIds.map((notificationId) =>
        Notifications.cancelScheduledNotificationAsync(notificationId)
      )
    );
  }

  const ids = await Promise.all(
    item.reminderLeadTimes.map(async (leadTime) => {
      const dueDate = set(new Date(item.nextDueDate), {
        hours: 9,
        minutes: 0,
        seconds: 0,
        milliseconds: 0,
      });
      const triggerDate = subDays(dueDate, leadTime);

      if (!isAfter(triggerDate, new Date())) {
        return null;
      }

      const identifier = await Notifications.scheduleNotificationAsync({
        content: {
          title: leadTime === 0 ? `${item.name} is due today` : `${item.name} is due soon`,
          body:
            leadTime === 0
              ? `Your ${item.kind} payment of £${item.amount.toFixed(2)} is due today.`
              : `Your ${item.kind} payment of £${item.amount.toFixed(2)} is due in ${leadTime} day${leadTime > 1 ? "s" : ""}.`,
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: triggerDate,
        },
      });

      return identifier;
    })
  );

  return ids.filter(Boolean) as string[];
}
