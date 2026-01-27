import { useOnboardingStore } from "@/store/onboardingStore";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useRef, useState } from "react";
import {
  Dimensions,
  FlatList,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Text,
  TouchableOpacity,
  View
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const { width, height } = Dimensions.get("window");

type OnboardingSlide = {
  id: string;
  icon?: keyof typeof Ionicons.glyphMap;
  title: string;
  description: string;
  color: string;
  bgColor: string;
  image?: string;
};

const slides: OnboardingSlide[] = [
  {
    id: "1",
    icon: "bicycle",
    title: "Manage Your Inventory",
    description:
      "Keep track of all your motorcycles in one place with ease and efficiency",
    color: "#3B82F6",
    bgColor: "#EFF6FF",
    image: "https://images.unsplash.com/photo-1511485977113-f34c92461ad9?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1170&q=80",
  },
  {
    id: "2",
    icon: "scan",
    title: "Smart OCR Scanning",
    description:
      "Scan documents and extract information automatically with AI technology",
    color: "#8B5CF6",
    bgColor: "#F5F3FF",
  },
  {
    id: "3",
    icon: "images",
    title: "Beautiful Gallery",
    description:
      "View and manage your motorcycle catalog with stunning visual displays",
    color: "#EC4899",
    bgColor: "#FDF2F8",
  },
  {
    id: "4",
    icon: "rocket",
    title: "Get Started",
    description:
      "Join us and streamline your motorcycle inventory management today",
    color: "#10B981",
    bgColor: "#ECFDF5",
  },
];

export default function OnboardingScreen() {
  const router = useRouter();
  const flatListRef = useRef<FlatList>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const markOnboardingComplete = useOnboardingStore(
    (state) => state.markOnboardingComplete
  );

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const offsetX = event.nativeEvent.contentOffset.x;
    const index = Math.round(offsetX / width);
    setCurrentIndex(index);
  };

  const handleSkip = () => {
    markOnboardingComplete();
    router.replace("/(auth)/login");
  };

  const handleBack = () => {
    if (currentIndex > 0) {
      flatListRef.current?.scrollToIndex({
        index: currentIndex - 1,
        animated: true,
      });
    }
  };

  const handleNext = () => {
    if (currentIndex < slides.length - 1) {
      flatListRef.current?.scrollToIndex({
        index: currentIndex + 1,
        animated: true,
      });
    } else {
      handleSkip();
    }
  };

  const renderSlide = ({ item }: { item: OnboardingSlide }) => (
    <View style={{ width }} className="flex-1 items-center justify-center px-8">
      {/* Illustration Circle */}
      <View
        className="w-72 h-72 rounded-full items-center justify-center mb-12"
        style={{ backgroundColor: item.bgColor }}
      >
        <View
          className="w-48 h-48 rounded-full items-center justify-center"
          style={{ backgroundColor: item.color + "30" }}
        >
          <Ionicons name={item.icon} size={80} color={item.color} />
        </View>
      </View>

      {/* Title */}
      <Text className="text-3xl font-bold text-gray-900 text-center mb-4 px-4">
        {item.title}
      </Text>

      {/* Description */}
      <Text className="text-base text-gray-600 text-center leading-6 px-6">
        {item.description}
      </Text>
    </View>
  );

  return (
    <SafeAreaView className="flex-1 bg-[#EFF6FF]">
      {/* Top Navigation */}
      <View className="flex-row justify-between items-center px-6 py-4 rounded-t-2xl">
        {/* Back Button */}
        <TouchableOpacity
          onPress={handleBack}
          className="w-10 h-10 items-center justify-center"
          disabled={currentIndex === 0}
        >
          {currentIndex > 0 && (
            <Ionicons name="arrow-back" size={24} color="#1F2937" />
          )}
        </TouchableOpacity>

        {/* Skip Button */}
        <TouchableOpacity onPress={handleSkip} className="px-4 py-2">
          <Text className="text-gray-700 font-medium text-base">Skip</Text>
        </TouchableOpacity>
      </View>

      {/* Slides */}
      <View className="flex-1">
        <FlatList
          ref={flatListRef}
          data={slides}
          renderItem={renderSlide}
          keyExtractor={(item) => item.id}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onScroll={handleScroll}
          scrollEventThrottle={16}
        />
      </View>

      {/* Bottom Section */}
      <View className="px-8 pb-8">
        {/* Pagination Dots */}
        <View className="flex-row justify-center items-center mb-8">
          {slides.map((slide, index) => (
            <View
              key={index}
              className="mx-1.5 rounded-full transition-all"
              style={{
                width: index === currentIndex ? 32 : 8,
                height: 8,
                backgroundColor:
                  index === currentIndex ? slides[currentIndex].color : "#D1D5DB",
              }}
            />
          ))}
        </View>

        {/* Next Button */}
        <TouchableOpacity
          onPress={handleNext}
          className="rounded-full items-center justify-center shadow-lg"
          style={{
            backgroundColor: slides[currentIndex].color,
            width: 64,
            height: 64,
            alignSelf: "flex-end",
          }}
          activeOpacity={0.8}
        >
          <Ionicons name="arrow-forward" size={28} color="white" />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
