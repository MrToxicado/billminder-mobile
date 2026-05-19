import AsyncStorage from "@react-native-async-storage/async-storage";
import * as SecureStore from "expo-secure-store";

import { Entitlement, RecurringItem, UserProfile } from "../types";

const sessionKey = "billminder.session";
const usersKey = "billminder.users";
const itemsKey = "billminder.items";
const entitlementKey = "billminder.entitlement";

export type StoredUser = UserProfile & { password: string };

export async function getStoredSession() {
  const raw = await SecureStore.getItemAsync(sessionKey);
  return raw ? (JSON.parse(raw) as UserProfile) : null;
}

export async function setStoredSession(user: UserProfile | null) {
  if (!user) {
    await SecureStore.deleteItemAsync(sessionKey);
    return;
  }

  await SecureStore.setItemAsync(sessionKey, JSON.stringify(user));
}

export async function getStoredUsers() {
  const raw = await AsyncStorage.getItem(usersKey);
  return raw ? (JSON.parse(raw) as StoredUser[]) : [];
}

export async function setStoredUsers(users: StoredUser[]) {
  await AsyncStorage.setItem(usersKey, JSON.stringify(users));
}

export async function getStoredItems() {
  const raw = await AsyncStorage.getItem(itemsKey);
  return raw ? (JSON.parse(raw) as RecurringItem[]) : [];
}

export async function setStoredItems(items: RecurringItem[]) {
  await AsyncStorage.setItem(itemsKey, JSON.stringify(items));
}

export async function getStoredEntitlement() {
  const raw = await AsyncStorage.getItem(entitlementKey);
  return raw ? (JSON.parse(raw) as Entitlement) : null;
}

export async function setStoredEntitlement(entitlement: Entitlement) {
  await AsyncStorage.setItem(entitlementKey, JSON.stringify(entitlement));
}
