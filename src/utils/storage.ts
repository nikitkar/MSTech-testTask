import * as SecureStore from "expo-secure-store";

export type SubscriptionPlan = "monthly" | "yearly" | null;

export interface SubscriptionData {
  plan: SubscriptionPlan;
  startDate: string;
  endDate: string;
}

// ✅ Используем только разрешенные символы: буквы, цифры, точки, тире, подчеркивания
const SUBSCRIPTION_KEY = "subscription_data"; // Убрали @
const ONBOARDING_COMPLETED = "onboarding_completed"; // Убрали @

const Storage = {
  async setItem(key: string, value: string): Promise<void> {
    try {
      await SecureStore.setItemAsync(key, value);
    } catch (error) {
      console.error("Ошибка сохранения в SecureStore:", error);
    }
  },

  async getItem(key: string): Promise<string | null> {
    try {
      return await SecureStore.getItemAsync(key);
    } catch (error) {
      console.error("Ошибка чтения из SecureStore:", error);
      return null;
    }
  },

  async removeItem(key: string): Promise<void> {
    try {
      await SecureStore.deleteItemAsync(key);
    } catch (error) {
      console.error("Ошибка удаления из SecureStore:", error);
    }
  },
};

// Сохранение подписки
export const saveSubscription = async (
  plan: SubscriptionPlan,
  daysValid: number,
): Promise<void> => {
  const startDate = new Date();
  const endDate = new Date();
  endDate.setDate(endDate.getDate() + daysValid);

  const subscriptionData: SubscriptionData = {
    plan,
    startDate: startDate.toISOString(),
    endDate: endDate.toISOString(),
  };

  await Storage.setItem(SUBSCRIPTION_KEY, JSON.stringify(subscriptionData));
};

// Получение данных подписки
export const getSubscription = async (): Promise<SubscriptionData | null> => {
  const data = await Storage.getItem(SUBSCRIPTION_KEY);
  if (data) {
    try {
      return JSON.parse(data);
    } catch (e) {
      console.error("Ошибка парсинга данных подписки:", e);
      return null;
    }
  }
  return null;
};

// Проверка активна ли подписка
export const isSubscriptionActive = async (): Promise<boolean> => {
  const subscription = await getSubscription();
  if (!subscription || !subscription.plan) return false;

  const now = new Date();
  const endDate = new Date(subscription.endDate);
  return endDate > now;
};

// Получение оставшихся дней подписки
export const getRemainingDays = async (): Promise<number | null> => {
  const subscription = await getSubscription();
  if (!subscription || !subscription.plan) return null;

  const now = new Date();
  const endDate = new Date(subscription.endDate);
  const diffTime = endDate.getTime() - now.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays > 0 ? diffDays : 0;
};

// Сохранение статуса онбординга
export const saveOnboardingCompleted = async (): Promise<void> => {
  await Storage.setItem(ONBOARDING_COMPLETED, "true");
};

// Проверка пройден ли онбординг
export const isOnboardingCompleted = async (): Promise<boolean> => {
  const value = await Storage.getItem(ONBOARDING_COMPLETED);
  return value === "true";
};

// Очистка всех данных (для тестирования)
export const clearAllData = async (): Promise<void> => {
  await Storage.removeItem(SUBSCRIPTION_KEY);
  await Storage.removeItem(ONBOARDING_COMPLETED);
};

// Очистка только онбординга (не трогает подписку)
export const clearOnboardingOnly = async (): Promise<void> => {
  await Storage.removeItem(ONBOARDING_COMPLETED);
};
