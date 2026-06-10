import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
} from "react-native";
import { router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import {
  saveSubscription,
  saveOnboardingCompleted,
  isSubscriptionActive,
} from "../utils/storage";

export default function PaywallScreen() {
  const [selectedPlan, setSelectedPlan] = useState<string>("yearly");
  const [loading, setLoading] = useState(false);
  const [hasSubscription, setHasSubscription] = useState(false);

  useEffect(() => {
    checkExistingSubscription();
  }, []);

  const checkExistingSubscription = async () => {
    const active = await isSubscriptionActive();
    if (active) {
      setHasSubscription(true);
    }
  };

  const plans = [
    {
      id: "monthly",
      name: "Месячная",
      price: "499",
      fullPrice: "499",
      period: "/месяц",
      daysValid: 30,
      features: [
        "Доступ ко всем книгам",
        "Безлимитное чтение",
        "Скачивание книг",
        "Поддержка 24/7",
      ],
      popular: false,
      savings: null,
    },
    {
      id: "yearly",
      name: "Годовая",
      price: "3990",
      fullPrice: "5988",
      period: "/год",
      daysValid: 365,
      features: [
        "Экономия 33%",
        "Доступ ко всем книгам",
        "Безлимитное чтение",
        "Скачивание книг",
        "Поддержка 24/7",
        "Эксклюзивные новинки",
      ],
      popular: true,
      savings: "Экономия 1998 ₽",
    },
  ];

  const handleSubscribe = async () => {
    setLoading(true);

    // Имитация процесса оплаты (1.5 секунды)
    setTimeout(async () => {
      const selectedPlanData = plans.find((p) => p.id === selectedPlan);
      if (selectedPlanData) {
        await saveSubscription(
          selectedPlanData.id as "monthly" | "yearly",
          selectedPlanData.daysValid,
        );
        await saveOnboardingCompleted();

        // Переход на главный экран
        router.replace("/home");
      }
      setLoading(false);
    }, 1500);
  };

  const handleRestore = async () => {
    Alert.alert(
      "Восстановление покупок",
      "Проверяем ваши предыдущие покупки...",
      [
        {
          text: "OK",
          onPress: async () => {
            const active = await isSubscriptionActive();
            if (active) {
              Alert.alert("Успешно", "Ваша подписка активна!");
              router.replace("/home");
            } else {
              Alert.alert("Не найдено", "Активных подписок не обнаружено");
            }
          },
        },
      ],
    );
  };

  // Если уже есть активная подписка
  if (hasSubscription) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.alreadySubscribedContainer}>
          <Ionicons name="checkmark-circle" size={80} color="#10b981" />
          <Text style={styles.alreadyTitle}>
            У вас уже есть активная подписка!
          </Text>
          <Text style={styles.alreadyText}>
            Перейдите в магазин чтобы продолжить чтение
          </Text>
          <TouchableOpacity
            style={styles.goToStoreButton}
            onPress={() => router.replace("/home")}
          >
            <Text style={styles.goToStoreButtonText}>Перейти в магазин</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Кнопка закрытия */}
      <TouchableOpacity
        style={styles.closeButton}
        onPress={() => router.back()}
      >
        <Ionicons name="close" size={24} color="#1f2937" />
      </TouchableOpacity>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Заголовок */}
        <View style={styles.header}>
          <View style={styles.headerIcon}>
            <Ionicons name="diamond" size={40} color="#6366f1" />
          </View>
          <Text style={styles.title}>Премиум доступ</Text>
          <Text style={styles.subtitle}>
            Откройте доступ к тысячам книг и станьте частью нашего книжного
            сообщества
          </Text>
        </View>

        {/* Карточки подписок */}
        <View style={styles.plansContainer}>
          {plans.map((plan) => (
            <TouchableOpacity
              key={plan.id}
              style={[
                styles.planCard,
                selectedPlan === plan.id && styles.selectedPlanCard,
                plan.popular && styles.popularCard,
              ]}
              onPress={() => setSelectedPlan(plan.id)}
              activeOpacity={0.8}
            >
              {plan.popular && (
                <View style={styles.popularBadge}>
                  <Text style={styles.popularText}>Популярный выбор</Text>
                </View>
              )}

              {plan.savings && (
                <View style={styles.savingsBadge}>
                  <Text style={styles.savingsText}>{plan.savings}</Text>
                </View>
              )}

              <View style={styles.planHeader}>
                <Text style={styles.planName}>{plan.name}</Text>
                <View style={styles.priceContainer}>
                  <Text style={styles.planPrice}>{plan.price} ₽</Text>
                  <Text style={styles.planPeriod}>{plan.period}</Text>
                </View>
              </View>

              {plan.fullPrice !== plan.price && (
                <Text style={styles.oldPrice}>
                  Обычная цена {plan.fullPrice} ₽
                </Text>
              )}

              <View style={styles.divider} />

              <View style={styles.featuresContainer}>
                {plan.features.map((feature, index) => (
                  <View key={index} style={styles.featureItem}>
                    <Ionicons
                      name="checkmark-circle"
                      size={20}
                      color="#10b981"
                    />
                    <Text style={styles.featureText}>{feature}</Text>
                  </View>
                ))}
              </View>

              {selectedPlan === plan.id && (
                <View style={styles.selectedIndicator}>
                  <Ionicons name="radio-button-on" size={24} color="#6366f1" />
                </View>
              )}
            </TouchableOpacity>
          ))}
        </View>

        {/* Кнопка продолжить */}
        <TouchableOpacity
          style={[styles.subscribeButton, loading && styles.disabledButton]}
          onPress={handleSubscribe}
          disabled={loading}
          activeOpacity={0.8}
        >
          {loading ? (
            <ActivityIndicator color="white" size="small" />
          ) : (
            <>
              <Text style={styles.subscribeButtonText}>Продолжить</Text>
              <Ionicons name="arrow-forward" size={20} color="white" />
            </>
          )}
        </TouchableOpacity>

        {/* Кнопка восстановления */}
        <TouchableOpacity style={styles.restoreButton} onPress={handleRestore}>
          <Text style={styles.restoreButtonText}>Восстановить покупки</Text>
        </TouchableOpacity>

        {/* Условия использования */}
        <Text style={styles.terms}>
          Подписка автоматически продлевается. Отменить можно в настройках
          аккаунта за 24 часа до окончания.
          {"\n"}
          Оплата произойдет после подтверждения покупки в App Store.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  scrollContent: {
    paddingBottom: 30,
  },
  closeButton: {
    position: "absolute",
    top: 60,
    right: 20,
    zIndex: 10,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#f3f4f6",
    justifyContent: "center",
    alignItems: "center",
  },
  header: {
    alignItems: "center",
    paddingTop: 80,
    paddingHorizontal: 20,
    marginBottom: 30,
  },
  headerIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#eef2ff",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 10,
    color: "#1f2937",
  },
  subtitle: {
    fontSize: 16,
    textAlign: "center",
    color: "#6b7280",
    lineHeight: 24,
  },
  plansContainer: {
    paddingHorizontal: 20,
    gap: 16,
  },
  planCard: {
    padding: 20,
    borderRadius: 20,
    backgroundColor: "#f9fafb",
    borderWidth: 2,
    borderColor: "transparent",
    position: "relative",
  },
  selectedPlanCard: {
    borderColor: "#6366f1",
    backgroundColor: "#f8f7ff",
  },
  popularCard: {
    backgroundColor: "#fef3c7",
  },
  popularBadge: {
    position: "absolute",
    top: -12,
    right: 20,
    backgroundColor: "#f59e0b",
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
    zIndex: 1,
  },
  popularText: {
    color: "white",
    fontSize: 12,
    fontWeight: "600",
  },
  savingsBadge: {
    position: "absolute",
    top: -12,
    left: 20,
    backgroundColor: "#10b981",
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
    zIndex: 1,
  },
  savingsText: {
    color: "white",
    fontSize: 12,
    fontWeight: "600",
  },
  planHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  planName: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#1f2937",
  },
  priceContainer: {
    flexDirection: "row",
    alignItems: "baseline",
  },
  planPrice: {
    fontSize: 26,
    fontWeight: "bold",
    color: "#6366f1",
  },
  planPeriod: {
    fontSize: 14,
    color: "#6b7280",
    marginLeft: 4,
  },
  oldPrice: {
    fontSize: 14,
    color: "#9ca3af",
    textDecorationLine: "line-through",
    marginBottom: 15,
  },
  divider: {
    height: 1,
    backgroundColor: "#e5e7eb",
    marginVertical: 15,
  },
  featuresContainer: {
    gap: 10,
  },
  featureItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  featureText: {
    fontSize: 14,
    color: "#4b5563",
  },
  selectedIndicator: {
    position: "absolute",
    bottom: 15,
    right: 15,
  },
  subscribeButton: {
    marginHorizontal: 20,
    marginTop: 30,
    marginBottom: 15,
    backgroundColor: "#6366f1",
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 10,
  },
  disabledButton: {
    opacity: 0.7,
  },
  subscribeButtonText: {
    color: "white",
    fontSize: 18,
    fontWeight: "600",
  },
  restoreButton: {
    marginHorizontal: 20,
    marginBottom: 20,
    paddingVertical: 12,
    alignItems: "center",
  },
  restoreButtonText: {
    color: "#6366f1",
    fontSize: 16,
    fontWeight: "500",
  },
  terms: {
    textAlign: "center",
    fontSize: 12,
    color: "#9ca3af",
    marginHorizontal: 20,
    marginTop: 10,
    lineHeight: 18,
  },
  alreadySubscribedContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 30,
  },
  alreadyTitle: {
    fontSize: 24,
    fontWeight: "bold",
    textAlign: "center",
    marginTop: 20,
    marginBottom: 10,
    color: "#1f2937",
  },
  alreadyText: {
    fontSize: 16,
    textAlign: "center",
    color: "#6b7280",
    marginBottom: 30,
  },
  goToStoreButton: {
    backgroundColor: "#6366f1",
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 15,
  },
  goToStoreButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
  },
});
