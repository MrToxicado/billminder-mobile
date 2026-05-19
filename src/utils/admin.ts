import Constants from "expo-constants";

const extra = Constants.expoConfig?.extra ?? {};
const ownerEmailsRaw =
  process.env.EXPO_PUBLIC_OWNER_EMAILS ??
  (extra["ownerEmails"] as string | undefined) ??
  "";

export function getOwnerEmails() {
  return ownerEmailsRaw
    .split(",")
    .map((email: string) => email.trim().toLowerCase())
    .filter(Boolean);
}

export function isOwnerEmail(email?: string | null) {
  if (!email) {
    return false;
  }

  return getOwnerEmails().includes(email.trim().toLowerCase());
}
