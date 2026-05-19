import { Platform } from "react-native";
import Constants from "expo-constants";

import { mockEntitlement } from "../data/mock";
import { Entitlement, PaywallPackage } from "../types";

let purchasesModule: any;
let configuredAppUserId: string | null = null;
let customerInfoListener: ((info: any) => void) | null = null;

function isWeb() {
  return Platform.OS === "web";
}

function isExpoGo() {
  return Constants.executionEnvironment === "storeClient";
}

function getRevenueCatApiKey() {
  if (isWeb()) {
    return process.env.EXPO_PUBLIC_REVENUECAT_WEB_BILLING_API_KEY;
  }

  const testStoreKey = process.env.EXPO_PUBLIC_REVENUECAT_TEST_STORE_API_KEY;

  if (__DEV__ && testStoreKey) {
    return testStoreKey;
  }

  return Platform.OS === "ios"
    ? process.env.EXPO_PUBLIC_REVENUECAT_API_KEY_IOS
    : process.env.EXPO_PUBLIC_REVENUECAT_API_KEY_ANDROID;
}

function inferPlanFromIdentifier(identifier?: string) {
  const normalized = identifier?.toLowerCase() ?? "";

  if (normalized.includes("year") || normalized.includes("annual")) {
    return "yearly" as const;
  }

  if (normalized.includes("month")) {
    return "monthly" as const;
  }

  return undefined;
}

function mapCustomerInfoToEntitlement(info: any): Entitlement {
  const active = info?.entitlements?.active?.premium;

  if (!active) {
    return mockEntitlement;
  }

  const productIdentifier =
    active.productIdentifier ??
    active.identifier ??
    active.productPlanIdentifier ??
    undefined;

  return {
    isPremium: true,
    source: "revenuecat",
    trialActive: Boolean(active.periodType === "trial"),
    plan: inferPlanFromIdentifier(productIdentifier) ?? "monthly",
    expiresAt: active.expirationDate ?? undefined,
  };
}

function mapPackageToPaywallPackage(pkg: any): PaywallPackage {
  const product = pkg?.product ?? {};
  const identifier = pkg?.identifier ?? pkg?.packageType ?? "unknown";
  const title = product.title || product.identifier || identifier;
  const priceLabel = product.priceString || "";
  const packageType = inferPlanFromIdentifier(identifier);
  const periodLabel =
    packageType === "yearly"
      ? "Billed yearly"
      : packageType === "monthly"
        ? "Billed monthly"
        : "Subscription";

  return {
    id: identifier,
    title,
    priceLabel,
    periodLabel,
    packageType,
  };
}

async function getPurchases() {
  if (isExpoGo() || isWeb()) {
    return null;
  }

  if (purchasesModule) {
    return purchasesModule;
  }

  try {
    purchasesModule = await import("react-native-purchases");
    return purchasesModule;
  } catch (_error) {
    return null;
  }
}

export function isRevenueCatConfigured() {
  return Boolean(getRevenueCatApiKey());
}

export async function configurePurchases(appUserId?: string | null) {
  if (isExpoGo() || isWeb()) {
    return false;
  }

  const module = await getPurchases();
  const apiKey = getRevenueCatApiKey();

  if (!module?.default || !apiKey) {
    return false;
  }

  const Purchases = module.default;

  try {
    const nextUserId = appUserId ?? undefined;

    if (!configuredAppUserId) {
      Purchases.configure({ apiKey, appUserID: nextUserId });
      configuredAppUserId = nextUserId ?? "__anonymous__";
    } else if (appUserId && configuredAppUserId !== appUserId) {
      await Purchases.logIn(appUserId);
      configuredAppUserId = appUserId;
    }

    return true;
  } catch (_error) {
    return false;
  }
}

export async function syncPurchasesUser(userId: string | null) {
  if (isExpoGo() || isWeb()) {
    return mockEntitlement;
  }

  const module = await getPurchases();

  if (!module?.default) {
    return mockEntitlement;
  }

  const Purchases = module.default;
  await configurePurchases(userId);

  try {
    if (userId) {
      const result = await Purchases.logIn(userId);
      configuredAppUserId = userId;
      return mapCustomerInfoToEntitlement(result.customerInfo);
    }

    const info = await Purchases.logOut();
    configuredAppUserId = "__anonymous__";
    return mapCustomerInfoToEntitlement(info);
  } catch (_error) {
    return getEntitlement();
  }
}

export async function listenForEntitlementUpdates(onChange: (entitlement: Entitlement) => void) {
  if (isExpoGo() || isWeb()) {
    return () => undefined;
  }

  const module = await getPurchases();

  if (!module?.default) {
    return () => undefined;
  }

  const Purchases = module.default;

  if (customerInfoListener) {
    Purchases.removeCustomerInfoUpdateListener(customerInfoListener);
  }

  customerInfoListener = (info: any) => {
    onChange(mapCustomerInfoToEntitlement(info));
  };

  Purchases.addCustomerInfoUpdateListener(customerInfoListener);

  return () => {
    if (customerInfoListener) {
      Purchases.removeCustomerInfoUpdateListener(customerInfoListener);
      customerInfoListener = null;
    }
  };
}

export async function getPaywallPackages(): Promise<PaywallPackage[]> {
  if (isExpoGo() || isWeb()) {
    return [
      {
        id: "dev_monthly",
        title: "Monthly Premium",
        priceLabel: isWeb() ? "Web access" : "Testing mode",
        periodLabel: isWeb() ? "Available once store billing is live" : "Expo Go testing purchase",
        packageType: "monthly",
      },
      {
        id: "dev_yearly",
        title: "Yearly Premium",
        priceLabel: isWeb() ? "Web access" : "Testing mode",
        periodLabel: isWeb() ? "Available once store billing is live" : "Expo Go testing purchase",
        packageType: "yearly",
      },
    ];
  }

  const module = await getPurchases();

  if (!module?.default) {
    return [];
  }

  const offerings = await module.default.getOfferings();
  const packages = offerings.current?.availablePackages ?? [];
  return packages.map(mapPackageToPaywallPackage);
}

export async function getEntitlement(): Promise<Entitlement> {
  if (isExpoGo() || isWeb()) {
    return mockEntitlement;
  }

  const module = await getPurchases();

  if (!module?.default) {
    return mockEntitlement;
  }

  try {
    const info = await module.default.getCustomerInfo();
    return mapCustomerInfoToEntitlement(info);
  } catch (_error) {
    return mockEntitlement;
  }
}

export async function purchasePremium(packageId?: string): Promise<Entitlement> {
  if (isExpoGo() || isWeb()) {
    return {
      ...mockEntitlement,
      isPremium: true,
      trialActive: false,
      expiresAt: undefined,
    };
  }

  const module = await getPurchases();

  if (!module?.default) {
    return {
      ...mockEntitlement,
      isPremium: true,
      trialActive: false,
      expiresAt: undefined,
    };
  }

  const offerings = await module.default.getOfferings();
  const packages = offerings.current?.availablePackages ?? [];
  const selected =
    packages.find((pkg: any) => pkg.identifier === packageId) ??
    packages.find((pkg: any) => inferPlanFromIdentifier(pkg.identifier) === "yearly") ??
    packages[0];

  if (!selected) {
    return mockEntitlement;
  }

  const { customerInfo } = await module.default.purchasePackage(selected);
  return mapCustomerInfoToEntitlement(customerInfo);
}

export async function restorePurchases(): Promise<Entitlement> {
  if (isExpoGo() || isWeb()) {
    return mockEntitlement;
  }

  const module = await getPurchases();

  if (!module?.default) {
    return mockEntitlement;
  }

  try {
    const info = await module.default.restorePurchases();
    return mapCustomerInfoToEntitlement(info);
  } catch (_error) {
    return mockEntitlement;
  }
}
