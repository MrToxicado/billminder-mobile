import React, { useEffect, useState } from "react";
import { ActivityIndicator, Platform, View } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import { palette } from "../constants/theme";
import { useApp } from "../services/AppProvider";
import { AuthMode } from "../types";
import { AuthScreen } from "../screens/AuthScreen";
import { HomeScreen } from "../screens/HomeScreen";
import { InsightsScreen } from "../screens/InsightsScreen";
import { ItemFormScreen } from "../screens/ItemFormScreen";
import { LandingScreen } from "../screens/LandingScreen";
import { OnboardingScreen } from "../screens/OnboardingScreen";
import { PaywallScreen } from "../screens/PaywallScreen";
import { SettingsScreen } from "../screens/SettingsScreen";
import { UpcomingScreen } from "../screens/UpcomingScreen";
import { WaitlistInsightsScreen } from "../screens/WaitlistInsightsScreen";
import { brand } from "../constants/brand";

type AppStackParamList = {
  Tabs: undefined;
  ItemForm: { itemId?: string } | undefined;
  Paywall: undefined;
  WaitlistInsights: undefined;
};

const RootStack = createNativeStackNavigator<AppStackParamList>();
const Tab = createBottomTabNavigator();
const webLandingPreferenceKey = "billminder.web.showLanding";
const webTabCenterStyleId = "billminder-web-tab-center";

function shouldForceLandingFromUrl() {
  if (Platform.OS !== "web" || typeof window === "undefined") {
    return false;
  }

  const params = new URLSearchParams(window.location.search);
  return params.get("landing") === "1";
}

function syncLandingQueryParam(showLanding: boolean) {
  if (Platform.OS !== "web" || typeof window === "undefined") {
    return;
  }

  const url = new URL(window.location.href);

  if (showLanding) {
    url.searchParams.set("landing", "1");
  } else {
    url.searchParams.delete("landing");
  }

  window.history.replaceState({}, "", url.toString());
}

function MainTabs({
  onAddItem,
  onOpenPaywall,
  onEdit,
  onOpenLanding,
  onOpenWaitlistInsights,
}: {
  onAddItem: () => void;
  onOpenPaywall: () => void;
  onEdit: (id: string) => void;
  onOpenLanding: () => void;
  onOpenWaitlistInsights: () => void;
}) {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: "#0a1626",
          borderTopColor: "#193049",
          height: 64,
          paddingTop: 0,
          paddingBottom: 0,
        },
        tabBarActiveTintColor: palette.cream,
        tabBarInactiveTintColor: palette.slate,
        tabBarIcon: () => <View />,
        tabBarIconStyle: {
          display: "none",
        },
        tabBarItemStyle: {
          justifyContent: "center",
          alignItems: "center",
          paddingTop: 0,
          paddingBottom: 0,
        },
        tabBarLabelStyle: {
          fontSize: 13,
          fontWeight: "700",
          margin: 0,
          padding: 0,
          lineHeight: 16,
        },
      }}
    >
      <Tab.Screen name="Home" options={{ tabBarLabel: "Home" }}>
        {() => <HomeScreen onAddItem={onAddItem} onOpenPaywall={onOpenPaywall} />}
      </Tab.Screen>
      <Tab.Screen name="Upcoming" options={{ tabBarLabel: "Upcoming" }}>
        {() => <UpcomingScreen onEdit={onEdit} />}
      </Tab.Screen>
      <Tab.Screen name="Insights" options={{ tabBarLabel: "Insights" }}>
        {() => <InsightsScreen onOpenPaywall={onOpenPaywall} />}
      </Tab.Screen>
      <Tab.Screen name="Settings" options={{ tabBarLabel: "Settings" }}>
        {() => (
          <SettingsScreen
            onOpenPaywall={onOpenPaywall}
            onOpenLanding={onOpenLanding}
            onOpenWaitlistInsights={onOpenWaitlistInsights}
          />
        )}
      </Tab.Screen>
    </Tab.Navigator>
  );
}

function SignedOutNavigator({ onOpenLanding }: { onOpenLanding: () => void }) {
  const { signIn, signUp } = useApp();
  const [showAuth, setShowAuth] = useState(Platform.OS !== "web");
  const [mode, setMode] = useState<AuthMode>("signUp");

  if (Platform.OS === "web" && !showAuth) {
    return (
      <LandingScreen
        onContinueToApp={() => {
          setMode("signUp");
          setShowAuth(true);
        }}
      />
    );
  }

  return showAuth ? (
    <AuthScreen
      mode={mode}
      onModeChange={setMode}
      onSignIn={signIn}
      onSignUp={signUp}
      onBackToLanding={() => {
        setShowAuth(false);
        onOpenLanding();
      }}
    />
  ) : (
    <OnboardingScreen
      onContinue={() => {
        setMode("signUp");
        setShowAuth(true);
      }}
    />
  );
}

function SignedInNavigator({ onOpenLanding }: { onOpenLanding: () => void }) {
  return (
    <RootStack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: "#09111f" },
        headerTintColor: palette.cream,
        contentStyle: { backgroundColor: "#09111f" },
        headerBackButtonDisplayMode: "minimal",
      }}
    >
      <RootStack.Screen name="Tabs" options={{ headerShown: false }}>
        {({ navigation }) => (
          <MainTabs
            onAddItem={() => navigation.navigate("ItemForm")}
            onOpenPaywall={() => navigation.navigate("Paywall")}
            onEdit={(itemId) => navigation.navigate("ItemForm", { itemId })}
            onOpenLanding={onOpenLanding}
            onOpenWaitlistInsights={() => navigation.navigate("WaitlistInsights")}
          />
        )}
      </RootStack.Screen>
      <RootStack.Screen
        name="ItemForm"
        options={{ title: "Recurring item", presentation: "modal" }}
      >
        {({ navigation, route }) => (
          <ItemFormScreen itemId={route.params?.itemId} onDone={() => navigation.goBack()} />
        )}
      </RootStack.Screen>
      <RootStack.Screen name="Paywall" component={PaywallScreen} options={{ title: "Premium" }} />
      <RootStack.Screen
        name="WaitlistInsights"
        component={WaitlistInsightsScreen}
        options={{ title: "Waitlist insights" }}
      />
    </RootStack.Navigator>
  );
}

export function AppNavigator() {
  const { booting, user } = useApp();
  const [showWebLanding, setShowWebLanding] = useState(() => {
    if (Platform.OS !== "web" || typeof window === "undefined") {
      return false;
    }

    if (shouldForceLandingFromUrl()) {
      return true;
    }

    return window.localStorage.getItem(webLandingPreferenceKey) === "true";
  });

  useEffect(() => {
    if (Platform.OS !== "web" || typeof document === "undefined") {
      return;
    }

    const existing = document.getElementById(webTabCenterStyleId);

    if (existing) {
      return;
    }

    const style = document.createElement("style");
    style.id = webTabCenterStyleId;
    style.textContent = `
      a[role="tab"] {
        justify-content: center !important;
        align-items: center !important;
      }
    `;

    document.head.appendChild(style);

    return () => {
      style.remove();
    };
  }, []);

  useEffect(() => {
    if (Platform.OS !== "web" || typeof window === "undefined") {
      return;
    }

    window.localStorage.setItem(
      webLandingPreferenceKey,
      showWebLanding ? "true" : "false"
    );
    syncLandingQueryParam(showWebLanding);
  }, [showWebLanding]);

  useEffect(() => {
    if (Platform.OS !== "web" || typeof document === "undefined") {
      return;
    }

    if (booting) {
      document.title = brand.name;
      return;
    }

    if (showWebLanding) {
      document.title = `${brand.name} | Waitlist`;
      return;
    }

    document.title = user ? `${brand.name} | Home` : `${brand.name} | Create account`;
  }, [booting, showWebLanding, user]);

  if (booting) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: "#09111f",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <ActivityIndicator color={palette.sky} size="large" />
      </View>
    );
  }

  if (Platform.OS === "web" && showWebLanding) {
    return (
      <NavigationContainer documentTitle={{ enabled: false }}>
        <LandingScreen
          onContinueToApp={() => {
            setShowWebLanding(false);
          }}
        />
      </NavigationContainer>
    );
  }

  return (
    <NavigationContainer documentTitle={{ enabled: false }}>
      {user ? (
        <SignedInNavigator onOpenLanding={() => setShowWebLanding(true)} />
      ) : (
        <SignedOutNavigator onOpenLanding={() => setShowWebLanding(true)} />
      )}
    </NavigationContainer>
  );
}
