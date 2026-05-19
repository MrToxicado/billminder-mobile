export type RecurringFrequency = "weekly" | "monthly" | "quarterly" | "yearly";
export type ReminderLeadTime = 0 | 1 | 3;
export type RecurringCategory =
  | "Housing"
  | "Utilities"
  | "Streaming"
  | "Insurance"
  | "Transport"
  | "Wellness"
  | "Software"
  | "Mobile"
  | "Other";
export type RecurringKind = "subscription" | "bill";

export type RecurringItem = {
  id: string;
  userId: string;
  name: string;
  providerName?: string;
  amount: number;
  currency: "GBP";
  category: RecurringCategory;
  frequency: RecurringFrequency;
  nextDueDate: string;
  reminderLeadTimes: ReminderLeadTime[];
  notes?: string;
  kind: RecurringKind;
  createdAt: string;
  updatedAt: string;
  notificationIds?: string[];
};

export type UserProfile = {
  id: string;
  fullName: string;
  email: string;
  createdAt: string;
};

export type Entitlement = {
  isPremium: boolean;
  source: "mock" | "revenuecat";
  trialActive: boolean;
  expiresAt?: string;
  plan?: "monthly" | "yearly";
};

export type PaywallPackage = {
  id: string;
  title: string;
  priceLabel: string;
  periodLabel: string;
  packageType?: "monthly" | "yearly";
};

export type DashboardInsight = {
  totalDueNext7Days: number;
  activeMonthlySpend: number;
  renewalsThisMonth: number;
  nextPayment?: RecurringItem;
  dueSoon: RecurringItem[];
};

export type AuthMode = "signIn" | "signUp";

export type WaitlistSignup = {
  id: string;
  email: string;
  market: string;
  source: string;
  biggestPainPoint?: string;
  referrer?: string;
  deviceType?: string;
  campaign?: string;
  note?: string;
  createdAt: string;
};

export type WaitlistInsights = {
  totalSignups: number;
  todaySignups: number;
  conversionEvents: number;
  landingViews: number;
  previewClicks: number;
  waitlistClicks: number;
  waitlistSubmitAttempts: number;
  waitlistSubmitSuccesses: number;
  signupConversionRate: number;
  previewClickRate: number;
  topPainPoints: Array<{ label: string; count: number }>;
  topSources: Array<{ label: string; count: number }>;
  topCampaigns: Array<{ label: string; count: number }>;
  recentSignups: WaitlistSignup[];
};
