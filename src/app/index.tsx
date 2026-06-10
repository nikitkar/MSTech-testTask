import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Dimensions,
  Animated,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

const { width, height } = Dimensions.get("window");

// Данные для трех слайдов онбординга
const onboardingData = [
  {
    id: "1",
    title: "Добро пожаловать в BookStore!",
    description:
      "Откройте для себя тысячи книг на любой вкус. Читайте где угодно и когда угодно.",
    icon: "book-outline",
    color: "#6366f1",
    backgroundColor: "#eef2ff",
  },
  {
    id: "2",
    title: "Огромный выбор книг",
    description:
      "Классика, современная проза, детективы, фантастика и многое другое. Более 10 000 книг в нашей библиотеке.",
    icon: "library-outline",
    color: "#ec4899",
    backgroundColor: "#fdf2f8",
  },
  {
    id: "3",
    title: "Читайте с удовольствием",
    description:
      "Удобный плеер, настройка шрифтов, ночной режим и закладки. Всё для комфортного чтения.",
    icon: "happy-outline",
    color: "#f59e0b",
    backgroundColor: "#fffbeb",
  },
];

export default function OnboardingScreen() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const flatListRef = useRef<FlatList>(null);
  const scrollX = useRef(new Animated.Value(0)).current;
  const flatListIndex = useRef(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const isScrolling = useRef(false);

  // Функция для автоматического листания (циклическая)
  const startAutoScroll = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }

    intervalRef.current = setInterval(() => {
      if (isScrolling.current) return;

      let nextIndex = flatListIndex.current + 1;

      // Если дошли до конца, начинаем сначала
      if (nextIndex >= onboardingData.length) {
        nextIndex = 0;
      }

      flatListIndex.current = nextIndex;
      flatListRef.current?.scrollToIndex({
        index: nextIndex,
        animated: true,
      });
    }, 3000); // 3 секунды
  };

  // Запускаем автолистание при монтировании
  useEffect(() => {
    startAutoScroll();

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  // Обработка скролла (пальцем)
  const onScroll = Animated.event(
    [{ nativeEvent: { contentOffset: { x: scrollX } } }],
    { useNativeDriver: false },
  );

  const onMomentumScrollBegin = () => {
    isScrolling.current = true;
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  const onMomentumScrollEnd = (event: any) => {
    isScrolling.current = false;
    const newIndex = Math.round(event.nativeEvent.contentOffset.x / width);
    setCurrentIndex(newIndex);
    flatListIndex.current = newIndex;
    startAutoScroll(); // Перезапускаем автолистание
  };

  const onViewableItemsChanged = useRef(({ viewableItems }: any) => {
    if (viewableItems.length > 0 && !isScrolling.current) {
      setCurrentIndex(viewableItems[0].index);
      flatListIndex.current = viewableItems[0].index;
    }
  }).current;

  const viewabilityConfig = useRef({
    itemVisiblePercentThreshold: 50,
  }).current;

  // Прокрутка к слайду
  const scrollToIndex = (index: number) => {
    if (isScrolling.current) return;

    isScrolling.current = true;
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    flatListIndex.current = index;
    flatListRef.current?.scrollToIndex({ index, animated: true });
    setCurrentIndex(index);

    setTimeout(() => {
      isScrolling.current = false;
      startAutoScroll();
    }, 500);
  };

  // Кнопка "Продолжить"
  const handleContinue = () => {
    if (currentIndex < onboardingData.length - 1) {
      scrollToIndex(currentIndex + 1);
    } else {
      router.push("/paywall");
    }
  };

  // Рендер одного слайда
  const renderItem = ({ item, index }: any) => {
    // Анимация появления иконки
    const inputRange = [
      (index - 1) * width,
      index * width,
      (index + 1) * width,
    ];

    const translateY = scrollX.interpolate({
      inputRange,
      outputRange: [50, 0, 50],
    });

    const scale = scrollX.interpolate({
      inputRange,
      outputRange: [0.7, 1, 0.7],
    });

    const opacity = scrollX.interpolate({
      inputRange,
      outputRange: [0.5, 1, 0.5],
    });

    return (
      <Animated.View
        style={[
          styles.slide,
          { backgroundColor: item.backgroundColor },
          { opacity },
        ]}
      >
        <Animated.View
          style={[
            styles.iconContainer,
            { backgroundColor: item.color + "20" },
            { transform: [{ translateY }, { scale }] },
          ]}
        >
          <Ionicons name={item.icon as any} size={100} color={item.color} />
        </Animated.View>

        <Animated.Text style={[styles.title, { transform: [{ translateY }] }]}>
          {item.title}
        </Animated.Text>

        <Animated.Text
          style={[styles.description, { transform: [{ translateY }] }]}
        >
          {item.description}
        </Animated.Text>
      </Animated.View>
    );
  };

  // Рендер точек (индикатор)
  const renderDots = () => {
    return (
      <View style={styles.dotsContainer}>
        {onboardingData.map((_, i) => {
          const inputRange = [(i - 1) * width, i * width, (i + 1) * width];

          const dotWidth = scrollX.interpolate({
            inputRange,
            outputRange: [8, 24, 8],
            extrapolate: "clamp",
          });

          const dotOpacity = scrollX.interpolate({
            inputRange,
            outputRange: [0.4, 1, 0.4],
            extrapolate: "clamp",
          });

          return (
            <TouchableOpacity
              key={i}
              onPress={() => scrollToIndex(i)}
              activeOpacity={0.7}
            >
              <Animated.View
                style={[
                  styles.dot,
                  {
                    width: dotWidth,
                    opacity: dotOpacity,
                    backgroundColor: onboardingData[i].color,
                  },
                ]}
              />
            </TouchableOpacity>
          );
        })}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        ref={flatListRef}
        data={onboardingData}
        renderItem={renderItem}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={onScroll}
        onMomentumScrollBegin={onMomentumScrollBegin}
        onMomentumScrollEnd={onMomentumScrollEnd}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={viewabilityConfig}
        keyExtractor={(item) => item.id}
        decelerationRate="fast"
        scrollEventThrottle={16}
      />

      <View style={styles.bottomContainer}>
        {renderDots()}

        <TouchableOpacity
          style={styles.button}
          onPress={handleContinue}
          activeOpacity={0.8}
        >
          <Text style={styles.buttonText}>
            {currentIndex === onboardingData.length - 1
              ? "Начать"
              : "Продолжить"}
          </Text>
          <Ionicons
            name={
              currentIndex === onboardingData.length - 1
                ? "checkmark-circle"
                : "arrow-forward-circle"
            }
            size={24}
            color="white"
          />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  slide: {
    width,
    height: height - 120,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 30,
  },
  iconContainer: {
    width: 160,
    height: 160,
    borderRadius: 80,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 50,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 16,
    color: "#1f2937",
  },
  description: {
    fontSize: 16,
    textAlign: "center",
    color: "#6b7280",
    lineHeight: 24,
    paddingHorizontal: 20,
  },
  bottomContainer: {
    position: "absolute",
    bottom: 50,
    left: 0,
    right: 0,
    alignItems: "center",
  },
  dotsContainer: {
    flexDirection: "row",
    marginBottom: 30,
    gap: 8,
  },
  dot: {
    height: 8,
    borderRadius: 4,
  },
  button: {
    backgroundColor: "#6366f1",
    flexDirection: "row",
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 40,
    alignItems: "center",
    gap: 8,
    shadowColor: "#6366f1",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 5,
  },
  buttonText: {
    color: "white",
    fontSize: 18,
    fontWeight: "600",
  },
});
