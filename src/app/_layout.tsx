import { Stack, router, useSegments } from "expo-router";
import { useEffect, useState } from "react";
import { View, ActivityIndicator } from "react-native";
import { isOnboardingCompleted, isSubscriptionActive } from "../utils/storage";

export default function RootLayout() {
  const segments = useSegments();
  const [isReady, setIsReady] = useState(false);
  const [initialRoute, setInitialRoute] = useState<
    "onboarding" | "paywall" | "home"
  >("onboarding");

  useEffect(() => {
    checkAuthState();
  }, []);

  useEffect(() => {
    if (isReady) {
      handleNavigation();
    }
  }, [segments, isReady]);

  const checkAuthState = async () => {
    try {
      const onboardingCompleted = await isOnboardingCompleted();
      const subscriptionActive = await isSubscriptionActive();

      console.log("🔍 Проверка состояния:");
      console.log("  - Онбординг пройден:", onboardingCompleted);
      console.log("  - Подписка активна:", subscriptionActive);

      if (!onboardingCompleted) {
        setInitialRoute("onboarding");
      } else if (!subscriptionActive) {
        setInitialRoute("paywall");
      } else {
        setInitialRoute("home");
      }

      setIsReady(true);
    } catch (error) {
      console.error("Ошибка при проверке состояния:", error);
      setInitialRoute("onboarding");
      setIsReady(true);
    }
  };

  const handleNavigation = () => {
    const currentRoute = segments[0] || "index";

    // Определяем, где должен находиться пользователь
    let targetRoute: string;

    if (initialRoute === "onboarding") {
      targetRoute = "index";
    } else if (initialRoute === "paywall") {
      targetRoute = "paywall";
    } else {
      targetRoute = "home";
    }

    // Если пользователь не там, где должен быть - перенаправляем
    if (currentRoute !== targetRoute && targetRoute !== "index") {
      router.replace(targetRoute as any);
    }
  };

  if (!isReady) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: "#fff",
        }}
      >
        <ActivityIndicator size="large" color="#6366f1" />
      </View>
    );
  }

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: "slide_from_right",
        contentStyle: { backgroundColor: "#fff" },
      }}
    >
      <Stack.Screen
        name="index"
        options={{
          title: "Онбординг",
        }}
      />
      <Stack.Screen
        name="paywall"
        options={{
          title: "Подписка",
          presentation: "modal",
          animation: "slide_from_bottom",
        }}
      />
      <Stack.Screen
        name="home"
        options={{
          title: "Главная",
        }}
      />
    </Stack>
  );
}
