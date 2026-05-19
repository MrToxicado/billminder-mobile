import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import * as Haptics from "expo-haptics";

import { freeItemLimit, launchDemoItems, mockEntitlement, starterItems } from "../data/mock";
import {
  Entitlement,
  PaywallPackage,
  RecurringItem,
  ReminderLeadTime,
  UserProfile,
} from "../types";
import {
  buildDashboardInsight,
  ensureFutureDueDate,
  normalizeRecurringItems,
} from "../utils/recurrence";
import { isOwnerEmail } from "../utils/admin";
import {
  getStoredEntitlement,
  getStoredItems,
  getStoredSession,
  getStoredUsers,
  setStoredEntitlement,
  setStoredItems,
  setStoredSession,
  setStoredUsers,
  StoredUser,
} from "./storage";
import {
  configurePurchases,
  getEntitlement,
  getPaywallPackages,
  listenForEntitlementUpdates,
  purchasePremium,
  restorePurchases,
  syncPurchasesUser,
} from "./purchases";
import { rescheduleItemNotifications } from "./notifications";
import {
  deleteRecurringItem,
  getCurrentSupabaseUserProfile,
  getSupabaseConfigError,
  isInvalidRefreshTokenError,
  listRecurringItems,
  signInWithSupabase,
  signOutFromSupabase,
  signUpWithSupabase,
  supabase,
  upsertRecurringItems,
  verifySupabaseConnection,
} from "./supabase";

type DraftItem = Omit<RecurringItem, "id" | "userId" | "createdAt" | "updatedAt">;

type AppContextValue = {
  booting: boolean;
  user: UserProfile | null;
  items: RecurringItem[];
  entitlement: Entitlement;
  paywallPackages: PaywallPackage[];
  presentationMode: boolean;
  addItem: (draft: DraftItem) => Promise<{ ok: boolean; reason?: string }>;
  updateItem: (id: string, draft: DraftItem) => Promise<void>;
  deleteItem: (id: string) => Promise<void>;
  signIn: (email: string, password: string) => Promise<{ ok: boolean; message?: string }>;
  signUp: (
    fullName: string,
    email: string,
    password: string
  ) => Promise<{ ok: boolean; message?: string }>;
  signOut: () => Promise<void>;
  restore: () => Promise<void>;
  upgrade: (packageId?: string) => Promise<void>;
  loadLaunchDemoData: () => Promise<{ ok: boolean; message?: string }>;
  setPresentationMode: (enabled: boolean) => void;
};

const AppContext = createContext<AppContextValue | undefined>(undefined);

function generateId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }

  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (char) => {
    const random = Math.floor(Math.random() * 16);
    const value = char === "x" ? random : (random & 0x3) | 0x8;
    return value.toString(16);
  });
}

function normalizeReminderLeadTimes(
  isPremium: boolean,
  leadTimes: ReminderLeadTime[]
): ReminderLeadTime[] {
  return isPremium ? leadTimes : [leadTimes[0] ?? 1];
}

function shouldUseSupabase() {
  return getSupabaseConfigError() === null;
}

function getFriendlyAuthErrorMessage(error: unknown, fallback: string) {
  const message =
    error instanceof Error ? error.message : typeof error === "string" ? error : "";
  const normalized = message.toLowerCase();

  if (normalized.includes("valid password")) {
    return "Please use a stronger password with at least 6 characters.";
  }

  if (
    normalized.includes("at least 6 characters") ||
    normalized.includes("password should be at least")
  ) {
    return "Please use a password with at least 6 characters.";
  }

  if (normalized.includes("email rate limit exceeded")) {
    return "Too many signup attempts were made recently. Please wait a few minutes and try again.";
  }

  if (normalized.includes("anonymous sign-ins are disabled")) {
    return "Signup is temporarily unavailable. Please try again in a moment.";
  }

  if (normalized.includes("invalid login credentials")) {
    return "Incorrect email or password.";
  }

  if (normalized.includes("email not confirmed")) {
    return "Please confirm your email first, then sign in.";
  }

  if (normalized.includes("user already registered")) {
    return "An account with that email already exists. Please sign in instead.";
  }

  return fallback;
}

async function loadOrSeedSupabaseItems(userId: string) {
  const remoteItems = normalizeRecurringItems(await listRecurringItems(userId));

  if (remoteItems.length > 0) {
    return remoteItems;
  }

  const seededItems = starterItems(userId).map((item) =>
    ensureFutureDueDate({
      ...item,
      id: generateId(),
    })
  );
  return normalizeRecurringItems(await upsertRecurringItems(seededItems));
}

async function loadSupabaseSessionState() {
  const cloudUser = await getCurrentSupabaseUserProfile();

  if (!cloudUser) {
    return {
      user: null,
      items: [],
    };
  }

  return {
    user: cloudUser,
    items: await loadOrSeedSupabaseItems(cloudUser.id),
  };
}

async function resetInvalidSupabaseSession() {
  try {
    await signOutFromSupabase("local");
  } catch {
    // If local sign-out also fails, we still want the app to recover into a signed-out state.
  }
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [booting, setBooting] = useState(true);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [items, setItemsState] = useState<RecurringItem[]>([]);
  const [entitlement, setEntitlementState] = useState<Entitlement>(mockEntitlement);
  const [paywallPackages, setPaywallPackages] = useState<PaywallPackage[]>([]);
  const [presentationMode, setPresentationMode] = useState(false);

  useEffect(() => {
    async function bootstrap() {
      try {
        await configurePurchases();
        const storedEntitlement = await getStoredEntitlement();
        const revenueEntitlement = await getEntitlement();
        const resolvedEntitlement = storedEntitlement ?? revenueEntitlement ?? mockEntitlement;
        setEntitlementState(resolvedEntitlement);
        setPaywallPackages(await getPaywallPackages());

        const supabaseConfigError = getSupabaseConfigError();
        if (!supabaseConfigError) {
          await verifySupabaseConnection();
          const cloudState = await loadSupabaseSessionState();
          setUser(cloudState.user);
          setItemsState(cloudState.items);

          console.log("[BillMinder] Supabase connection verified.");
          return;
        }

        console.log(`[BillMinder] Supabase not ready: ${supabaseConfigError}`);
        const [session, allItems] = await Promise.all([getStoredSession(), getStoredItems()]);
        const normalizedItems = session
          ? normalizeRecurringItems(allItems.filter((item) => item.userId === session.id))
          : [];

        setUser(session);
        setItemsState(normalizedItems);

        if (session) {
          const remaining = allItems.filter((item) => item.userId !== session.id);
          await setStoredItems([...remaining, ...normalizedItems]);
        }
      } catch (error) {
        if (isInvalidRefreshTokenError(error)) {
          await resetInvalidSupabaseSession();
          setUser(null);
          setItemsState([]);
          console.warn("[BillMinder] Cleared stale Supabase session after invalid refresh token.");
          return;
        }

        console.warn("[BillMinder] Bootstrap warning.", error);
      } finally {
        setBooting(false);
      }
    }

    bootstrap();
  }, []);

  useEffect(() => {
    let unsubscribe: (() => void) | undefined;

    async function attachListener() {
      unsubscribe = await listenForEntitlementUpdates(async (nextEntitlement) => {
        setEntitlementState(nextEntitlement);
        await setStoredEntitlement(nextEntitlement);
      });
    }

    attachListener();

    return () => {
      unsubscribe?.();
    };
  }, []);

  useEffect(() => {
    if (!shouldUseSupabase() || !supabase) {
      return;
    }

    const subscription = supabase.auth.onAuthStateChange(async (_event, session) => {
      try {
        if (!session?.user) {
          setUser(null);
          setItemsState([]);
          return;
        }

        const cloudState = await loadSupabaseSessionState();
        setUser(cloudState.user);
        setItemsState(cloudState.items);
      } catch (error) {
        if (isInvalidRefreshTokenError(error)) {
          await resetInvalidSupabaseSession();
          setUser(null);
          setItemsState([]);
          console.warn("[BillMinder] Cleared stale Supabase session during auth sync.");
          return;
        }

        console.warn("[BillMinder] Auth state sync warning.", error);
      }
    });

    return () => {
      subscription.data.subscription.unsubscribe();
    };
  }, []);

  async function persistItems(nextItems: RecurringItem[]) {
    if (shouldUseSupabase()) {
      const persistedItems = normalizeRecurringItems(await upsertRecurringItems(nextItems));
      setItemsState(persistedItems);
      return;
    }

    const normalizedItems = normalizeRecurringItems(nextItems);
    setItemsState(normalizedItems);
    const allItems = await getStoredItems();
    const remaining = allItems.filter((item) => item.userId !== user?.id);
    await setStoredItems([...remaining, ...normalizedItems]);
  }

  async function signUp(fullName: string, email: string, password: string) {
    try {
      if (shouldUseSupabase()) {
        const result = await signUpWithSupabase(fullName, email, password);

        if (!result.user) {
          return {
            ok: false,
            message: result.needsEmailConfirmation
              ? "Your account was created successfully. Please confirm your email, then sign in."
              : "Unable to create your Supabase account right now.",
          };
        }

        const syncedEntitlement = await syncPurchasesUser(result.user.id);
        setUser(result.user);
        const seeded = starterItems(result.user.id).map((item) =>
          ensureFutureDueDate({
            ...item,
            id: generateId(),
          })
        );
        const persistedItems = normalizeRecurringItems(await upsertRecurringItems(seeded));
        setItemsState(persistedItems);
        await setStoredEntitlement(syncedEntitlement);
        setEntitlementState(syncedEntitlement);
        return { ok: true };
      }

      const users = await getStoredUsers();
      const exists = users.some((entry) => entry.email.toLowerCase() === email.toLowerCase());

      if (exists) {
        return { ok: false, message: "An account with that email already exists." };
      }

      const createdAt = new Date().toISOString();
      const newUser: StoredUser = {
        id: generateId(),
        fullName,
        email,
        password,
        createdAt,
      };

      await setStoredUsers([...users, newUser]);
      await setStoredSession(newUser);
      setUser(newUser);
      const seeded = starterItems(newUser.id);
      await setStoredItems([...(await getStoredItems()), ...seeded]);
      setItemsState(seeded);
      await setStoredEntitlement(mockEntitlement);
      setEntitlementState(mockEntitlement);
      return { ok: true };
    } catch (error) {
      console.warn("[BillMinder] Sign-up failed.", error);
      return {
        ok: false,
        message: getFriendlyAuthErrorMessage(error, "Unable to create your account right now."),
      };
    }
  }

  async function signIn(email: string, password: string) {
    try {
      if (shouldUseSupabase()) {
        const cloudUser = await signInWithSupabase(email, password);
        const remoteItems = await loadOrSeedSupabaseItems(cloudUser.id);
        const syncedEntitlement = await syncPurchasesUser(cloudUser.id);
        setUser(cloudUser);
        setItemsState(remoteItems);
        setEntitlementState(syncedEntitlement);
        await setStoredEntitlement(syncedEntitlement);
        return { ok: true };
      }

      const users = await getStoredUsers();
      const found = users.find(
        (entry) =>
          entry.email.toLowerCase() === email.toLowerCase() && entry.password === password
      );

      if (!found) {
        return { ok: false, message: "Incorrect email or password." };
      }

      await setStoredSession(found);
      setUser(found);
      const allItems = await getStoredItems();
      const normalizedItems = normalizeRecurringItems(
        allItems.filter((item) => item.userId === found.id)
      );
      setItemsState(normalizedItems);
      const remaining = allItems.filter((item) => item.userId !== found.id);
      await setStoredItems([...remaining, ...normalizedItems]);
      return { ok: true };
    } catch (error) {
      console.warn("[BillMinder] Sign-in failed.", error);
      return {
        ok: false,
        message: getFriendlyAuthErrorMessage(error, "Unable to sign you in right now."),
      };
    }
  }

  async function signOut() {
    try {
      if (shouldUseSupabase()) {
        const resetEntitlement = await syncPurchasesUser(null);
        try {
          await signOutFromSupabase("local");
        } catch (error) {
          if (isInvalidRefreshTokenError(error)) {
            await resetInvalidSupabaseSession();
          } else {
            throw error;
          }
        }
        setEntitlementState(resetEntitlement);
        await setStoredEntitlement(resetEntitlement);
      } else {
        await setStoredSession(null);
      }
    } finally {
      setUser(null);
      setItemsState([]);
    }
  }

  async function addItem(draft: DraftItem) {
    if (!user) {
      return { ok: false, reason: "No active user." };
    }

    if (!entitlement.isPremium && items.length >= freeItemLimit) {
      return { ok: false, reason: "Free plan limit reached." };
    }

    const baseItem: RecurringItem = ensureFutureDueDate({
      ...draft,
      id: generateId(),
      userId: user.id,
      currency: "GBP",
      reminderLeadTimes: normalizeReminderLeadTimes(
        entitlement.isPremium,
        draft.reminderLeadTimes
      ),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
    const notificationIds = await rescheduleItemNotifications(baseItem);
    const nextItems = [...items, { ...baseItem, notificationIds }];
    await persistItems(nextItems);
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    return { ok: true };
  }

  async function updateItem(id: string, draft: DraftItem) {
    const nextItems = await Promise.all(
      items.map(async (existing) => {
        if (existing.id !== id) {
          return existing;
        }

        const baseItem = ensureFutureDueDate({
          ...existing,
          ...draft,
          reminderLeadTimes: normalizeReminderLeadTimes(
            entitlement.isPremium,
            draft.reminderLeadTimes
          ),
          updatedAt: new Date().toISOString(),
        });
        const notificationIds = await rescheduleItemNotifications(baseItem);
        return { ...baseItem, notificationIds };
      })
    );
    await persistItems(nextItems);
  }

  async function deleteItem(id: string) {
    if (shouldUseSupabase()) {
      await deleteRecurringItem(id);
      setItemsState(items.filter((item) => item.id !== id));
      return;
    }

    await persistItems(items.filter((item) => item.id !== id));
  }

  async function loadLaunchDemoData() {
    if (!user) {
      return { ok: false, message: "No active user." };
    }

    if (!isOwnerEmail(user.email)) {
      return { ok: false, message: "Only owner accounts can load launch demo data." };
    }

    const nextItems = normalizeRecurringItems(
      launchDemoItems(user.id).map((item) =>
        ensureFutureDueDate({
          ...item,
          id: generateId(),
        })
      )
    );

    try {
      if (shouldUseSupabase()) {
        await Promise.all(items.map((item) => deleteRecurringItem(item.id)));
      }

      await persistItems(nextItems);
      setPresentationMode(true);
      return { ok: true, message: "Launch demo data is ready for screenshots." };
    } catch (error) {
      console.warn("[BillMinder] Launch demo data failed.", error);
      return { ok: false, message: "Unable to load launch demo data right now." };
    }
  }

  async function upgrade(packageId?: string) {
    const next = await purchasePremium(packageId);
    setEntitlementState(next);
    await setStoredEntitlement(next);
  }

  async function restore() {
    const next = await restorePurchases();
    setEntitlementState(next);
    await setStoredEntitlement(next);
  }

  const value = useMemo<AppContextValue>(
    () => ({
      booting,
      user,
      items,
      entitlement,
      paywallPackages,
      presentationMode,
      addItem,
      updateItem,
      deleteItem,
      signIn,
      signUp,
      signOut,
      restore,
      upgrade,
      loadLaunchDemoData,
      setPresentationMode,
    }),
    [booting, user, items, entitlement, paywallPackages, presentationMode]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);

  if (!context) {
    throw new Error("useApp must be used within AppProvider");
  }

  return context;
}

export function useDashboard() {
  const { items } = useApp();
  return buildDashboardInsight(items);
}
