import { useOnboardingStore } from "@/store/onboardingStore";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useRef, useState } from "react";
import {
  Dimensions,
  FlatList,
  Image,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const { width, height } = Dimensions.get("window");

type OnboardingSlide = {
  id: string;
  image: any;
  title: string;
  description: string;
  color: string;
  bgColor: string;
};

const slides: OnboardingSlide[] = [
  {
    id: "1",
    image: require("@/assets/images/obn1.png"),
    title: "Kelola Stok Persediaan",
    description:
      "Dengan mudah lacak dan atur semua suku cadang dan aksesori motor di satu tempat.",
    color: "#d80202e5",
    bgColor: "#EFF6FF",
  },
  {
    id: "2",
    image: require("@/assets/images/obn2.png"),
    title: "Penerimaan Barang",
    description:
      "Kelola pengiriman barang masuk dan update stok dengan presisi.",
    color: "#1E57E2",
    bgColor: "#F5F3FF",
  },
  {
    id: "3",
    image: require("@/assets/images/obn3.png"),
    title: "Pengiriman Barang",
    description:
      "Optimalkan proses pengiriman dan pastikan barang sampai ke tujuan.",
    color: "#EC4899",
    bgColor: "#FDF2F8",
  },
  {
    id: "4",
    image: require("@/assets/images/obn4.png"),
    title: "Pengawasan Gudang",
    description:
      "Dapatkan gambaran menyeluruh operasi gudang secara langsung.",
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
  const insets = useSafeAreaInsets();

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
    <View style={{ width, height }} className="relative">
      {/* Full Screen Background Image */}
      <Image
        source={item.image}
        className="absolute inset-0 w-full h-full"
        resizeMode="cover"
      />

      {/* Gradient for Text Readability */}
      <LinearGradient
        colors={["transparent", "rgba(0,0,0,0.8)"]}
        className="absolute bottom-0 w-full h-[60%]"
      />

      {/* Text Container */}
      <View style={{ marginBottom: insets.bottom + 120 }} className="absolute bottom-0 w-full px-8">
        <Text className="text-3xl font-bold text-white text-center mb-4">
          {item.title}
        </Text>
        <Text className="text-base text-gray-200 text-center leading-6">
          {item.description}
        </Text>
      </View>
    </View>
  );

  return (
    <View className="flex-1 bg-black">
      {/* Slides */}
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

      {/* Top Navigation Overlay */}
      <View 
        style={{ top: insets.top + 10 }} 
        className="absolute left-0 right-0 flex-row justify-between items-center px-6"
      >
        {/* Back Button */}
        <TouchableOpacity
          onPress={handleBack}
          className="w-10 h-10"
          style={{ opacity: currentIndex === 0 ? 0 : 1 }}
          disabled={currentIndex === 0}
        >
          {/* <Ionicons name="arrow-back" size={24} color="white" /> */}
        </TouchableOpacity>

        {/* Skip Button */}
        <TouchableOpacity 
          onPress={handleSkip} 
          className="px-4 py-2 rounded-full bg-white/20"
        >
          <Text className="text-white font-medium text-base">Lewati</Text>
        </TouchableOpacity>
      </View>

      {/* Bottom Controls Overlay */}
      <View 
        style={{ bottom: insets.bottom + 20 }} 
        className="absolute left-0 right-0 px-8 flex-row justify-between items-center"
      >
        {/* Pagination Dots */}
        <View className="flex-row items-center">
          {slides.map((slide, index) => (
            <View
              key={index}
              className="mx-1 rounded-full"
              style={{
                width: index === currentIndex ? 24 : 8,
                height: 8,
                backgroundColor:
                  index === currentIndex ? slides[currentIndex].color : "rgba(255,255,255,0.3)",
              }}
            />
          ))}
        </View>

        {/* Next Button */}
        <TouchableOpacity
          onPress={handleNext}
          className={`${
            currentIndex === slides.length - 1 ? "px-8" : "px-4"
          } h-12 rounded-full items-center justify-center shadow-lg`}
          style={{
            backgroundColor: slides[currentIndex].color,
          }}
          activeOpacity={0.8}
        >
          {currentIndex === slides.length - 1 ? (
            <Text className="text-white font-bold text-base">Selesai</Text>
          ) : (
             <Text className="text-white font-bold text-base">Selanjutnya</Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}
