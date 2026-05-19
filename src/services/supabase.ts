import { createClient } from "@supabase/supabase-js";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Constants from "expo-constants";

import {
  RecurringCategory,
  RecurringFrequency,
  RecurringItem,
  RecurringKind,
  ReminderLeadTime,
  UserProfile,
  WaitlistInsights,
  WaitlistSignup,
} from "../types";

const extra = Constants.expoConfig?.extra ?? {};
const supabaseUrl =
  process.env.EXPO_PUBLIC_SUPABASE_URL ?? (extra["supabaseUrl"] as string | undefined);
const supabaseAnonKey =
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ??
  (extra["supabaseAnonKey"] as string | undefined);

type SupabaseRecurringItemRow = {
  id: string;
  user_id: string;
  name: string;
  provider_name: string | null;
  amount: number | string;
  currency: "GBP";
  category: RecurringCategory;
  frequency: RecurringFrequency;
  next_due_date: string;
  reminder_lead_times: number[];
  notes: string | null;
  kind: RecurringKind;
  created_at: string;
  updated_at: string;
};

type SupabaseProfileRow = {
  id: string;
  full_name: string;
  created_at: string;
};

type WaitlistSignupInput = {
  email: string;
  market?: string;
  source?: string;
  biggestPainPoint?: string;
  referrer?: string;
  deviceType?: string;
  campaign?: string;
  note?: string;
};

type SupabaseWaitlistSignupRow = {
  id: string;
  email: string;
  market: string;
  source: string;
  biggest_pain_point: string | null;
  referrer: string | null;
  device_type: string | null;
  campaign: string | null;
  note: string | null;
  created_at: string;
};

type SupabaseLandingEventRow = {
  id: string;
  event_name: string;
  session_id: string;
  market: string;
  source: string;
  path: string | null;
  referrer: string | null;
  pain_point: string | null;
  metadata: Record<string, unknown>;
  created_at: string;
};

type LandingEventInput = {
  eventName: string;
  sessionId: string;
  market?: string;
  source?: string;
  path?: string;
  referrer?: string;
  painPoint?: string;
  metadata?: Record<string, unknown>;
};

export const supabase =
  supabaseUrl && supabaseAnonKey
    ? createClient(supabaseUrl, supabaseAnonKey, {
        auth: {
          storage: AsyncStorage,
          autoRefreshToken: true,
          persistSession: true,
          detectSessionInUrl: false,
        },
      })
    : null;

export const isSupabaseConfigured = Boolean(supabase);

export function isInvalidRefreshTokenError(error: unknown) {
  const message =
    error instanceof Error ? error.message : typeof error === "string" ? error : "";
  const normalized = message.toLowerCase();

  return (
    normalized.includes("invalid refresh token") ||
    normalized.includes("refresh token not found") ||
    normalized.includes("jwt expired")
  );
}

async function withTimeout<T>(promise: Promise<T>, timeoutMs: number, message: string) {
  const timeoutOperation = new Promise<never>((_, reject) => {
    setTimeout(() => {
      reject(new Error(message));
    }, timeoutMs);
  });

  return Promise.race([promise, timeoutOperation]) as Promise<T>;
}

export function getSupabaseConfigError() {
  if (!supabaseUrl || !supabaseAnonKey) {
    return "Missing EXPO_PUBLIC_SUPABASE_URL or EXPO_PUBLIC_SUPABASE_ANON_KEY.";
  }

  if (
    supabaseUrl.includes("your-project-id.supabase.co") ||
    supabaseAnonKey === "your-supabase-anon-key"
  ) {
    return "Supabase environment variables still contain placeholder values.";
  }

  return null;
}

function requireSupabaseClient() {
  const configError = getSupabaseConfigError();

  if (!supabase || configError) {
    throw new Error(configError ?? "Supabase client is not configured.");
  }

  return supabase;
}

function mapProfileRowToUserProfile(row: SupabaseProfileRow, email: string): UserProfile {
  return {
    id: row.id,
    fullName: row.full_name,
    email,
    createdAt: row.created_at,
  };
}

async function getProfileForAuthUser(authUser: {
  id: string;
  email?: string;
  created_at?: string;
  user_metadata?: Record<string, unknown>;
}): Promise<UserProfile> {
  const client = requireSupabaseClient();
  const email = authUser.email ?? "";
  const { data, error } = await client
    .from("profiles")
    .select("*")
    .eq("id", authUser.id)
    .maybeSingle();

  if (error) {
    throw error;
  }

  if (data) {
    return mapProfileRowToUserProfile(data as SupabaseProfileRow, email);
  }

  const metadataName = authUser.user_metadata?.full_name;
  const fullName =
    typeof metadataName === "string" ? metadataName : email.split("@")[0] || "BillMinder user";

  const { data: createdProfile, error: createError } = await client
    .from("profiles")
    .upsert({
      id: authUser.id,
      full_name: fullName,
    })
    .select("*")
    .single();

  if (createError) {
    throw createError;
  }

  return mapProfileRowToUserProfile(createdProfile as SupabaseProfileRow, email);
}

export async function getCurrentSupabaseUserProfile() {
  const client = requireSupabaseClient();
  const { data: sessionData, error: sessionError } = await client.auth.getSession();

  if (sessionError) {
    throw sessionError;
  }

  if (!sessionData.session?.user) {
    return null;
  }

  return getProfileForAuthUser(sessionData.session.user);
}

export async function signUpWithSupabase(fullName: string, email: string, password: string) {
  const client = requireSupabaseClient();
  const { data, error } = await client.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: fullName,
      },
    },
  });

  if (error) {
    throw error;
  }

  if (!data.user || !data.session) {
    return {
      user: null,
      needsEmailConfirmation: true,
    };
  }

  const { error: profileError } = await client.from("profiles").upsert({
    id: data.user.id,
    full_name: fullName,
  });

  if (profileError) {
    throw profileError;
  }

  return {
    user: await getProfileForAuthUser(data.user),
    needsEmailConfirmation: false,
  };
}

export async function signInWithSupabase(email: string, password: string) {
  const client = requireSupabaseClient();
  const { data, error } = await client.auth.signInWithPassword({ email, password });

  if (error) {
    throw error;
  }

  if (!data.user) {
    throw new Error("No Supabase user returned after sign-in.");
  }

  return getProfileForAuthUser(data.user);
}

export async function signOutFromSupabase(scope: "global" | "local" = "global") {
  const client = requireSupabaseClient();
  const { error } = await client.auth.signOut({ scope });

  if (error) {
    throw error;
  }
}

function mapRowToRecurringItem(row: SupabaseRecurringItemRow): RecurringItem {
  return {
    id: row.id,
    userId: row.user_id,
    name: row.name,
    providerName: row.provider_name ?? undefined,
    amount: Number(row.amount),
    currency: row.currency,
    category: row.category,
    frequency: row.frequency,
    nextDueDate: row.next_due_date,
    reminderLeadTimes: row.reminder_lead_times as ReminderLeadTime[],
    notes: row.notes ?? undefined,
    kind: row.kind,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapRecurringItemToRow(item: RecurringItem): SupabaseRecurringItemRow {
  return {
    id: item.id,
    user_id: item.userId,
    name: item.name,
    provider_name: item.providerName ?? null,
    amount: item.amount,
    currency: item.currency,
    category: item.category,
    frequency: item.frequency,
    next_due_date: item.nextDueDate,
    reminder_lead_times: item.reminderLeadTimes,
    notes: item.notes ?? null,
    kind: item.kind,
    created_at: item.createdAt,
    updated_at: item.updatedAt,
  };
}

function mapWaitlistRow(row: SupabaseWaitlistSignupRow): WaitlistSignup {
  return {
    id: row.id,
    email: row.email,
    market: row.market,
    source: row.source,
    biggestPainPoint: row.biggest_pain_point ?? undefined,
    referrer: row.referrer ?? undefined,
    deviceType: row.device_type ?? undefined,
    campaign: row.campaign ?? undefined,
    note: row.note ?? undefined,
    createdAt: row.created_at,
  };
}

export async function verifySupabaseConnection() {
  const client = requireSupabaseClient();
  const response = await fetch(`${supabaseUrl}/auth/v1/settings`, {
    headers: {
      apikey: supabaseAnonKey as string,
      Authorization: `Bearer ${supabaseAnonKey as string}`,
    },
  });

  if (!response.ok) {
    throw new Error(`Supabase connection check failed with status ${response.status}.`);
  }

  const payload = (await response.json()) as { disable_signup?: boolean };

  return {
    ok: true as const,
    authSettingsLoaded: typeof payload.disable_signup === "boolean",
    hasSession: Boolean((await client.auth.getSession()).data.session),
  };
}

export async function listRecurringItems(userId: string) {
  const client = requireSupabaseClient();
  const { data, error } = await client
    .from("recurring_items")
    .select("*")
    .eq("user_id", userId)
    .order("next_due_date", { ascending: true });

  if (error) {
    throw error;
  }

  return (data ?? []).map((row) => mapRowToRecurringItem(row as SupabaseRecurringItemRow));
}

export async function upsertRecurringItems(items: RecurringItem[]) {
  if (!items.length) {
    return [];
  }

  const client = requireSupabaseClient();
  const rows = items.map(mapRecurringItemToRow);
  const { data, error } = await client
    .from("recurring_items")
    .upsert(rows, { onConflict: "id" })
    .select("*");

  if (error) {
    throw error;
  }

  return (data ?? []).map((row) => mapRowToRecurringItem(row as SupabaseRecurringItemRow));
}

export async function deleteRecurringItem(id: string) {
  const client = requireSupabaseClient();
  const { error } = await client.from("recurring_items").delete().eq("id", id);

  if (error) {
    throw error;
  }
}

export async function createWaitlistSignup(input: WaitlistSignupInput) {
  const client = requireSupabaseClient();
  const primaryInsert = client.from("waitlist_signups").insert({
    email: input.email.trim().toLowerCase(),
    market: input.market ?? "UK",
    source: input.source ?? "landing_page",
    biggest_pain_point: input.biggestPainPoint?.trim() || null,
    referrer: input.referrer?.trim() || null,
    device_type: input.deviceType?.trim() || null,
    campaign: input.campaign?.trim() || null,
    note: input.note?.trim() || null,
  });
  const { error } = await withTimeout(
    Promise.resolve(primaryInsert),
    10000,
    "Waitlist request timed out. Please try again in a moment."
  );

  if (error) {
    const normalized = String(error.message ?? "").toLowerCase();
    const isMissingOptionalColumn =
      normalized.includes("referrer") ||
      normalized.includes("device_type") ||
      normalized.includes("campaign") ||
      normalized.includes("note");

    if (!isMissingOptionalColumn) {
      throw error;
    }

    const fallbackInsert = client.from("waitlist_signups").insert({
      email: input.email.trim().toLowerCase(),
      market: input.market ?? "UK",
      source: input.source ?? "landing_page",
      biggest_pain_point: input.biggestPainPoint?.trim() || null,
    });

    const { error: fallbackError } = await withTimeout(
      Promise.resolve(fallbackInsert),
      10000,
      "Waitlist request timed out. Please try again in a moment."
    );

    if (fallbackError) {
      throw fallbackError;
    }
  }
}

export async function createLandingEvent(input: LandingEventInput) {
  const client = requireSupabaseClient();
  const insertOperation = client.from("landing_events").insert({
    event_name: input.eventName,
    session_id: input.sessionId,
    market: input.market ?? "UK",
    source: input.source ?? "landing_page",
    path: input.path ?? null,
    referrer: input.referrer ?? null,
    pain_point: input.painPoint ?? null,
    metadata: input.metadata ?? {},
  });

  const { error } = await withTimeout(
    Promise.resolve(insertOperation),
    5000,
    "Landing analytics request timed out."
  );

  if (error) {
    throw error;
  }
}

function countByLabel(values: Array<string | null | undefined>, fallbackLabel: string) {
  const counts = new Map<string, number>();

  for (const value of values) {
    const normalized = value?.trim() || fallbackLabel;
    counts.set(normalized, (counts.get(normalized) ?? 0) + 1);
  }

  return Array.from(counts.entries())
    .map(([label, count]) => ({ label, count }))
    .sort((left, right) => right.count - left.count)
    .slice(0, 4);
}

export async function getWaitlistInsights(
  range: "today" | "7d" | "30d" | "all" = "all"
): Promise<WaitlistInsights> {
  const client = requireSupabaseClient();
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const rangeStart =
    range === "all"
      ? null
      : range === "today"
        ? todayStart.toISOString()
        : new Date(Date.now() - (range === "7d" ? 7 : 30) * 24 * 60 * 60 * 1000).toISOString();

  let signupsQuery = client
    .from("waitlist_signups")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(100);
  let eventsQuery = client
    .from("landing_events")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(250);

  if (rangeStart) {
    signupsQuery = signupsQuery.gte("created_at", rangeStart);
    eventsQuery = eventsQuery.gte("created_at", rangeStart);
  }

  const [signupsResult, eventsResult] = await Promise.all([
    withTimeout(
      Promise.resolve(signupsQuery),
      10000,
      "Unable to load waitlist signups right now."
    ),
    withTimeout(
      Promise.resolve(eventsQuery),
      10000,
      "Unable to load landing analytics right now."
    ),
  ]);

  if (signupsResult.error) {
    throw signupsResult.error;
  }

  if (eventsResult.error) {
    throw eventsResult.error;
  }

  const signups = (signupsResult.data ?? []).map((row) =>
    mapWaitlistRow(row as SupabaseWaitlistSignupRow)
  );
  const events = (eventsResult.data ?? []) as SupabaseLandingEventRow[];
  const landingViews = events.filter((event) => event.event_name === "landing_view").length;
  const previewClicks = events.filter((event) => event.event_name === "cta_open_preview_click").length;
  const waitlistClicks = events.filter(
    (event) => event.event_name === "cta_join_waitlist_click"
  ).length;
  const waitlistSubmitAttempts = events.filter(
    (event) => event.event_name === "waitlist_submit_attempt"
  ).length;
  const waitlistSubmitSuccesses = events.filter(
    (event) => event.event_name === "waitlist_submit_success"
  ).length;
  const signupConversionRate =
    landingViews > 0 ? Number(((waitlistSubmitSuccesses / landingViews) * 100).toFixed(1)) : 0;
  const previewClickRate =
    landingViews > 0 ? Number(((previewClicks / landingViews) * 100).toFixed(1)) : 0;

  return {
    totalSignups: signups.length,
    todaySignups: signups.filter((signup) => new Date(signup.createdAt) >= todayStart).length,
    conversionEvents: events.filter(
      (event) =>
        event.event_name === "waitlist_submit_success" ||
        event.event_name === "cta_join_waitlist_click" ||
        event.event_name === "cta_open_preview_click"
    ).length,
    landingViews,
    previewClicks,
    waitlistClicks,
    waitlistSubmitAttempts,
    waitlistSubmitSuccesses,
    signupConversionRate,
    previewClickRate,
    topPainPoints: countByLabel(
      signups.map((signup) => signup.biggestPainPoint),
      "Unspecified"
    ),
    topSources: countByLabel(
      signups.map((signup) => signup.source),
      "direct"
    ),
    topCampaigns: countByLabel(
      signups.map((signup) => signup.campaign),
      "organic"
    ),
    recentSignups: signups.slice(0, 8),
  };
}
