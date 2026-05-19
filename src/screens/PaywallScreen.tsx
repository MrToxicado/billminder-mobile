import React, { useState } from "react";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";

import { ActionButton, Body, Eyebrow, Screen, SectionCard, Title } from "../components/ui";
import { brand } from "../constants/brand";
import { useApp } from "../services/AppProvider";
import { palette } from "../constants/theme";

export function PaywallScreen() {
  const { entitlement, paywallPackages, presentationMode, restore, upgrade } = useApp();
  const [busy, setBusy] = useState(false);
  const [selectedPackageId, setSelectedPackageId] = useState<string | null>(paywallPackages[0]?.id ?? null);

  React.useEffect(() => {
    if (!selectedPackageId && paywallPackages[0]?.id) {
      setSelectedPackageId(paywallPackages[0].id);
    }
  }, [paywallPackages, selectedPackageId]);

  const selectedPackage =
    paywallPackages.find((pkg) => pkg.id === selectedPackageId) ?? paywallPackages[0] ?? null;

  function getVisiblePackageCopy(pkg: { priceLabel?: string; periodLabel?: string; packageType?: string }) {
    const isDevCopy =
      pkg.priceLabel === "Testing mode" || pkg.periodLabel === "Expo Go testing purchase";

    if (!isDevCopy || !presentationMode) {
      return {
        priceLabel: pkg.priceLabel || "Configured in RevenueCat",
        periodLabel: pkg.periodLabel,
      };
    }

    return {
      priceLabel: pkg.packageType === "yearly" ? "Launch pricing at release" : "Launch pricing at release",
      periodLabel: "Store billing activates in production builds",
    };
  }

  async function handleUpgrade() {
    setBusy(true);
    try {
      await upgrade(selectedPackage?.id);
    } catch (error) {
      Alert.alert(
        "Purchase not completed",
        "RevenueCat products are not fully configured yet, so premium purchase testing still needs a proper development build and dashboard setup."
      );
    } finally {
      setBusy(false);
    }
  }

  async function handleRestore() {
    setBusy(true);
    try {
      await restore();
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen>
      <View style={{ gap: 16 }}>
        <Eyebrow>Premium</Eyebrow>
        <Title>Stay ahead of every renewal.</Title>
        <SectionCard style={styles.heroCard}>
          <Eyebrow>Why upgrade</Eyebrow>
          <Text style={styles.heroTitle}>See more than the next payment.</Text>
          <Body>
            Premium is for users who want a fuller view of upcoming renewals, more control over reminder timing, and fewer blind spots in monthly planning.
          </Body>
          <Body muted>
            Current entitlement: {entitlement.isPremium ? "Premium active" : "Free trial / free plan"}
          </Body>
        </SectionCard>
        <SectionCard>
          <Text style={styles.sectionTitle}>Included in premium</Text>
          <View style={styles.featureList}>
            <Body muted>Unlimited recurring items</Body>
            <Body muted>1-day and 3-day reminder combinations</Body>
            <Body muted>30-day renewal insights and smarter monthly forecast</Body>
            <Body muted>Purchase restore support for reinstall/login recovery</Body>
          </View>
        </SectionCard>
        <SectionCard>
          <View style={{ gap: 6 }}>
            <Text style={styles.sectionTitle}>Choose your plan</Text>
            <Body muted>Start with the plan that matches how often you want to pay. You can change this later in the store.</Body>
          </View>
          {paywallPackages.length ? (
            <View style={{ gap: 12 }}>
              {paywallPackages.map((pkg) => {
                const selected = pkg.id === selectedPackage?.id;
                const highlight =
                  pkg.packageType === "yearly" ? "Best for committed users" : "Best for trying it first";
                const visibleCopy = getVisiblePackageCopy(pkg);

                return (
                  <Pressable
                    key={pkg.id}
                    onPress={() => setSelectedPackageId(pkg.id)}
                    style={{
                      borderWidth: 1,
                      borderColor: selected ? palette.sky : "#294762",
                      backgroundColor: selected ? "#14314f" : "#0d1b2d",
                      borderRadius: 18,
                      padding: 16,
                      gap: 6,
                    }}
                  >
                    <View style={styles.packageHeader}>
                      <Text style={{ color: palette.cream, fontWeight: "800" }}>{pkg.title}</Text>
                      <View style={[styles.planBadge, selected && styles.planBadgeActive]}>
                        <Text style={[styles.planBadgeLabel, selected && styles.planBadgeLabelActive]}>
                          {highlight}
                        </Text>
                      </View>
                    </View>
                    <Text style={{ color: palette.cream }}>{visibleCopy.priceLabel}</Text>
                    <Text style={{ color: palette.slate }}>{visibleCopy.periodLabel}</Text>
                  </Pressable>
                );
              })}
            </View>
          ) : (
            <Body muted>
              No live RevenueCat offering was found yet. Once monthly and yearly packages are configured,
              they will appear here automatically.
            </Body>
          )}
        </SectionCard>
        <SectionCard style={styles.reassuranceCard}>
          <Eyebrow>Before you buy</Eyebrow>
          <Body>
            {brand.name} keeps your free-plan data. Upgrading only unlocks more visibility and reminder flexibility.
          </Body>
          <Body muted>
            If you reinstall or switch devices later, restore purchases is designed to recover premium access.
          </Body>
        </SectionCard>
        <ActionButton
          label={
            busy
              ? "Processing..."
              : selectedPackage?.packageType === "yearly"
                ? "Start yearly plan"
                : "Start free trial"
          }
          onPress={handleUpgrade}
        />
        <ActionButton label="Restore purchases" onPress={handleRestore} secondary />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  heroCard: {
    borderWidth: 1,
    borderColor: "#365f7d",
  },
  heroTitle: {
    color: palette.cream,
    fontSize: 24,
    fontWeight: "900",
  },
  sectionTitle: {
    color: palette.cream,
    fontWeight: "800",
  },
  featureList: {
    gap: 4,
  },
  packageHeader: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10,
  },
  planBadge: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: "#11243a",
    borderWidth: 1,
    borderColor: "#294762",
  },
  planBadgeActive: {
    backgroundColor: "#1b4366",
    borderColor: palette.sky,
  },
  planBadgeLabel: {
    color: palette.ink,
    fontSize: 11,
    fontWeight: "700",
  },
  planBadgeLabelActive: {
    color: palette.cream,
  },
  reassuranceCard: {
    borderWidth: 1,
    borderColor: "#21415e",
  },
});
