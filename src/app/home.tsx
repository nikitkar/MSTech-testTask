import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import {
  getSubscription,
  getRemainingDays,
  SubscriptionData,
} from "../utils/storage";

export default function HomeScreen() {
  const [subscription, setSubscription] = useState<SubscriptionData | null>(
    null,
  );
  const [remainingDays, setRemainingDays] = useState<number | null>(null);
  const [profileMenuVisible, setProfileMenuVisible] = useState(false);

  useEffect(() => {
    loadSubscriptionInfo();
  }, []);

  const loadSubscriptionInfo = async () => {
    const sub = await getSubscription();
    const days = await getRemainingDays();
    setSubscription(sub);
    setRemainingDays(days);
  };

  const getPlanName = () => {
    if (subscription?.plan === "monthly") return "Месячная";
    if (subscription?.plan === "yearly") return "Годовая";
    return "Нет подписки";
  };

  const getPlanColor = () => {
    if (subscription?.plan === "monthly") return "#6366f1";
    if (subscription?.plan === "yearly") return "#f59e0b";
    return "#9ca3af";
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("ru-RU", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const handleProfilePress = () => {
    Alert.alert("Аккаунт", "Здесь будет информация о профиле", [
      { text: "Закрыть", style: "cancel" },
      {
        text: "Управление подпиской",
        onPress: () => router.push("/paywall"),
      },
    ]);
  };

  // Категории книг
  const categories = [
    { id: 1, name: "Классика", icon: "📖", color: "#eef2ff" },
    { id: 2, name: "Детективы", icon: "🔍", color: "#fef3c7" },
    { id: 3, name: "Фантастика", icon: "🚀", color: "#e0e7ff" },
    { id: 4, name: "Романы", icon: "💕", color: "#fce7f3" },
  ];

  // Рекомендуемые книги
  const recommendedBooks = [
    {
      id: 1,
      title: "Мастер и Маргарита",
      author: "Михаил Булгаков",
      rating: 4.9,
      image: "📖",
    },
    {
      id: 2,
      title: "Преступление и наказание",
      author: "Фёдор Достоевский",
      rating: 4.8,
      image: "📚",
    },
    {
      id: 3,
      title: "Анна Каренина",
      author: "Лев Толстой",
      rating: 4.7,
      image: "📕",
    },
  ];

  // Новинки
  const newBooks = [
    { id: 4, title: "1984", author: "Джордж Оруэлл", rating: 4.9, image: "📗" },
    {
      id: 5,
      title: "Война и мир",
      author: "Лев Толстой",
      rating: 4.8,
      image: "📘",
    },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Шапка с профилем и лого */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Добро пожаловать!</Text>
            <Text style={styles.logo}>📚 BookStore</Text>
          </View>
          <TouchableOpacity
            style={styles.profileButton}
            onPress={handleProfilePress}
            activeOpacity={0.7}
          >
            <Ionicons name="person-circle" size={48} color="#6366f1" />
            <View style={styles.profileBadge}>
              <Text style={styles.profileBadgeText}>✓</Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* Карточка подписки */}
        <View
          style={[styles.subscriptionCard, { borderTopColor: getPlanColor() }]}
        >
          <View style={styles.subscriptionHeader}>
            <View style={styles.subscriptionIconContainer}>
              <Ionicons name="diamond" size={24} color={getPlanColor()} />
            </View>
            <Text style={styles.subscriptionTitle}>Статус подписки</Text>
          </View>

          <Text style={[styles.planName, { color: getPlanColor() }]}>
            {getPlanName()}
          </Text>

          {remainingDays && remainingDays > 0 ? (
            <>
              <View style={styles.daysContainer}>
                <Text style={styles.remainingDaysLabel}>Осталось дней:</Text>
                <Text
                  style={[styles.remainingDaysValue, { color: getPlanColor() }]}
                >
                  {remainingDays}
                </Text>
              </View>
              <Text style={styles.endDate}>
                Действует до{" "}
                {subscription?.endDate ? formatDate(subscription.endDate) : ""}
              </Text>
            </>
          ) : (
            <Text style={styles.noSubscriptionText}>
              У вас нет активной подписки
            </Text>
          )}

          <TouchableOpacity
            style={[styles.manageButton, { backgroundColor: getPlanColor() }]}
            onPress={() => router.push("/paywall")}
          >
            <Text style={styles.manageButtonText}>
              {remainingDays && remainingDays > 0
                ? "Управлять подпиской"
                : "Оформить подписку"}
            </Text>
            <Ionicons name="arrow-forward" size={16} color="white" />
          </TouchableOpacity>
        </View>

        {/* Информация о магазине */}
        <View style={styles.infoCard}>
          <View style={styles.infoHeader}>
            <Ionicons name="information-circle" size={24} color="#6366f1" />
            <Text style={styles.infoTitle}>О нашем магазине</Text>
          </View>
          <Text style={styles.infoText}>
            BookStore — это крупнейшая цифровая библиотека с более чем 10 000
            книг на любой вкус. Мы предлагаем лучшие произведения классической и
            современной литературы, а также эксклюзивные новинки от популярных
            авторов.
          </Text>
          <View style={styles.statsContainer}>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>10,000+</Text>
              <Text style={styles.statLabel}>Книг</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>500+</Text>
              <Text style={styles.statLabel}>Авторов</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>50,000+</Text>
              <Text style={styles.statLabel}>Читателей</Text>
            </View>
          </View>
        </View>

        {/* Категории */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Категории</Text>
            <TouchableOpacity>
              <Text style={styles.seeAllText}>Все →</Text>
            </TouchableOpacity>
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoriesContainer}
          >
            {categories.map((category) => (
              <TouchableOpacity
                key={category.id}
                style={[
                  styles.categoryCard,
                  { backgroundColor: category.color },
                ]}
              >
                <Text style={styles.categoryIcon}>{category.icon}</Text>
                <Text style={styles.categoryName}>{category.name}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Рекомендуемые книги */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Рекомендуем</Text>
            <TouchableOpacity>
              <Text style={styles.seeAllText}>Все →</Text>
            </TouchableOpacity>
          </View>
          {recommendedBooks.map((book) => (
            <TouchableOpacity key={book.id} style={styles.bookCard}>
              <Text style={styles.bookEmoji}>{book.image}</Text>
              <View style={styles.bookInfo}>
                <Text style={styles.bookTitle}>{book.title}</Text>
                <Text style={styles.bookAuthor}>{book.author}</Text>
                <View style={styles.ratingContainer}>
                  <Ionicons name="star" size={14} color="#f59e0b" />
                  <Text style={styles.ratingText}>{book.rating}</Text>
                </View>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#9ca3af" />
            </TouchableOpacity>
          ))}
        </View>

        {/* Новинки */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Новинки</Text>
            <TouchableOpacity>
              <Text style={styles.seeAllText}>Все →</Text>
            </TouchableOpacity>
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.horizontalBooksContainer}
          >
            {newBooks.map((book) => (
              <TouchableOpacity key={book.id} style={styles.horizontalBookCard}>
                <Text style={styles.horizontalBookEmoji}>{book.image}</Text>
                <Text style={styles.horizontalBookTitle} numberOfLines={2}>
                  {book.title}
                </Text>
                <Text style={styles.horizontalBookAuthor} numberOfLines={1}>
                  {book.author}
                </Text>
                <View style={styles.horizontalRating}>
                  <Ionicons name="star" size={12} color="#f59e0b" />
                  <Text style={styles.horizontalRatingText}>{book.rating}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Подвал */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            © 2024 BookStore. Все права защищены.
          </Text>
          <View style={styles.footerLinks}>
            <TouchableOpacity>
              <Text style={styles.footerLink}>Пользовательское соглашение</Text>
            </TouchableOpacity>
            <TouchableOpacity>
              <Text style={styles.footerLink}>Политика конфиденциальности</Text>
            </TouchableOpacity>
          </View>
        </View>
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
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 10,
  },
  greeting: {
    fontSize: 14,
    color: "#6b7280",
    marginBottom: 4,
  },
  logo: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#1f2937",
  },
  profileButton: {
    position: "relative",
  },
  profileBadge: {
    position: "absolute",
    bottom: 0,
    right: 0,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: "#10b981",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#fff",
  },
  profileBadgeText: {
    color: "white",
    fontSize: 10,
    fontWeight: "bold",
  },
  subscriptionCard: {
    marginHorizontal: 20,
    marginTop: 10,
    marginBottom: 20,
    padding: 20,
    backgroundColor: "#fff",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    borderTopWidth: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  subscriptionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 12,
  },
  subscriptionIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#f3f4f6",
    justifyContent: "center",
    alignItems: "center",
  },
  subscriptionTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#6b7280",
  },
  planName: {
    fontSize: 28,
    fontWeight: "bold",
    marginBottom: 12,
  },
  daysContainer: {
    flexDirection: "row",
    alignItems: "baseline",
    marginBottom: 4,
  },
  remainingDaysLabel: {
    fontSize: 14,
    color: "#6b7280",
    marginRight: 8,
  },
  remainingDaysValue: {
    fontSize: 20,
    fontWeight: "bold",
  },
  endDate: {
    fontSize: 12,
    color: "#9ca3af",
    marginBottom: 20,
  },
  noSubscriptionText: {
    fontSize: 14,
    color: "#ef4444",
    marginBottom: 20,
  },
  manageButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 12,
    borderRadius: 12,
  },
  manageButtonText: {
    color: "white",
    fontSize: 14,
    fontWeight: "600",
  },
  infoCard: {
    marginHorizontal: 20,
    marginBottom: 20,
    padding: 20,
    backgroundColor: "#f9fafb",
    borderRadius: 20,
  },
  infoHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 12,
  },
  infoTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1f2937",
  },
  infoText: {
    fontSize: 14,
    color: "#6b7280",
    lineHeight: 20,
    marginBottom: 20,
  },
  statsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  statItem: {
    flex: 1,
    alignItems: "center",
  },
  statNumber: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#6366f1",
  },
  statLabel: {
    fontSize: 12,
    color: "#6b7280",
    marginTop: 4,
  },
  statDivider: {
    width: 1,
    height: 30,
    backgroundColor: "#e5e7eb",
  },
  section: {
    marginHorizontal: 20,
    marginBottom: 25,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1f2937",
  },
  seeAllText: {
    fontSize: 14,
    color: "#6366f1",
    fontWeight: "500",
  },
  categoriesContainer: {
    gap: 12,
  },
  categoryCard: {
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 30,
    marginRight: 12,
  },
  categoryIcon: {
    fontSize: 24,
    marginBottom: 6,
  },
  categoryName: {
    fontSize: 13,
    fontWeight: "500",
    color: "#4b5563",
  },
  bookCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 16,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#f3f4f6",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 1,
  },
  bookEmoji: {
    fontSize: 44,
    marginRight: 15,
  },
  bookInfo: {
    flex: 1,
  },
  bookTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1f2937",
  },
  bookAuthor: {
    fontSize: 13,
    color: "#6b7280",
    marginTop: 2,
  },
  ratingContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 6,
  },
  ratingText: {
    fontSize: 12,
    color: "#f59e0b",
    fontWeight: "600",
  },
  horizontalBooksContainer: {
    gap: 15,
  },
  horizontalBookCard: {
    width: 130,
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#f3f4f6",
    alignItems: "center",
    marginRight: 12,
  },
  horizontalBookEmoji: {
    fontSize: 48,
    marginBottom: 10,
  },
  horizontalBookTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1f2937",
    textAlign: "center",
    marginBottom: 4,
  },
  horizontalBookAuthor: {
    fontSize: 11,
    color: "#6b7280",
    textAlign: "center",
    marginBottom: 6,
  },
  horizontalRating: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  horizontalRatingText: {
    fontSize: 11,
    color: "#f59e0b",
    fontWeight: "600",
  },
  footer: {
    marginTop: 20,
    paddingHorizontal: 20,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: "#f3f4f6",
    alignItems: "center",
  },
  footerText: {
    fontSize: 12,
    color: "#9ca3af",
    marginBottom: 10,
  },
  footerLinks: {
    flexDirection: "row",
    gap: 20,
  },
  footerLink: {
    fontSize: 11,
    color: "#6366f1",
  },
});
