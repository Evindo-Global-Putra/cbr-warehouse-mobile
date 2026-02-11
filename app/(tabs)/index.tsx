import { PermissionModal } from "@/components/PermissionModal";
import { SuccessModal } from "@/components/SuccessModal";
import { useProfile } from "@/hooks/useProfile";
import { useAuthStore } from "@/store/authStore";
import { useLocationStore } from "@/store/locationStore";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import * as Location from "expo-location";
import * as Notifications from "expo-notifications";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Animated,
  Dimensions,
  FlatList,
  Image,
  RefreshControl,
  ScrollView,
  Text,
  TouchableOpacity,
  View
} from "react-native";
import { Camera } from "react-native-vision-camera";

export default function DashboardScreen() {
  const [showWelcomeModal, setShowWelcomeModal] = useState(false);
  const [showNotificationPermission, setShowNotificationPermission] = useState(false);
  const [showLocationPermission, setShowLocationPermission] = useState(false);
  // const [showCameraPermission, setShowCameraPermission] = useState(false);
  const { userLocation, setUserLocation } = useLocationStore();
  const [welcomeMessage, setWelcomeMessage] = useState("Welcome back!");

  const { data: profileData, isLoading: isProfileLoading, refetch: refetchProfile } = useProfile();
  
  // Date Formatting
  const currentDate = new Date();
  const dateOptions: Intl.DateTimeFormatOptions = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' };
  const formattedDate = currentDate.toLocaleDateString('id-ID', dateOptions);

  // Show permission modals first, then welcome modal on first mount after login
  const justLoggedIn = useAuthStore((state) => state.justLoggedIn);
  const clearJustLoggedIn = useAuthStore((state) => state.clearJustLoggedIn);
  const isFirstLogin = useAuthStore((state) => state.isFirstLogin);
  const markNotFirstLogin = useAuthStore((state) => state.markNotFirstLogin);
  const user = useAuthStore((state) => state.user);
  const [activeBannerIndex, setActiveBannerIndex] = useState(0); // Added for carousel dots
  const [isRefetching, setIsRefetching] = useState(false);
  const { width: SCREEN_WIDTH } = Dimensions.get("window");
  const refetch = async () => {
      setIsRefetching(true);
      await refetchProfile();
      // Simulate dashboard refresh
      setTimeout(() => setIsRefetching(false), 1000);
  };

  // Blinking Animation
  const blinkAnim = useRef(new Animated.Value(1)).current;

  useFocusEffect(
    useCallback(() => {
      const animation = Animated.loop(
        Animated.sequence([
          Animated.timing(blinkAnim, {
            toValue: 0.2, // Fade out
            duration: 800,
            useNativeDriver: true,
          }),
          Animated.timing(blinkAnim, {
            toValue: 1, // Fade in
            duration: 800,
            useNativeDriver: true,
          }),
        ])
      );
      
      animation.start();

      return () => {
        animation.stop();
        blinkAnim.setValue(1); // Reset to visible
      };
    }, [blinkAnim])
  );

  const KATALOG_GUDANG_SLIDES = [
    {
      id: "1",
      title: "Katalog Gudang",
      description: "Periksa Katalog Gudang",
      buttonText: "Lihat Semua",
      link: "/(tabs)/catalog",
      gradient: ['#1E57E2', '#18367F'] as const,
    },
    {
      id: "2",
      title: "Pengaturan Stok",
      description: "Atur Stok Gudang",
      buttonText: "Atur Stok",
      link: "/(tabs)/catalog",
      gradient: ['#1E57E2', '#18367F'] as const,
    },
    {
      id: "3",
      title: "Laporan Gudang",
      description: "Informasi Gudang",
      buttonText: "Periksa Laporan",
      link: "/(tabs)/catalog",
      gradient: ['#1E57E2', '#18367F'] as const,
    },
  ];  

  useEffect(() => {
    if (justLoggedIn) {
      const checkPermissionsAndShow = async () => {
        // Clear flag here to prevent multiple runs but ensure we're inside the flow
        clearJustLoggedIn();
        
        try {
          // Check current permission status
          const notificationStatus = await Notifications.getPermissionsAsync();
          const locationStatus = await Location.getForegroundPermissionsAsync();
          const cameraStatus = await Camera.getCameraPermissionStatus();

          const hasNotification = notificationStatus.granted;
          const hasLocation = locationStatus.granted;
          const hasCamera = cameraStatus === 'granted';

          // If all permissions already granted, skip to welcome modal
          if (hasNotification && hasLocation && hasCamera) {
            // Set welcome message
            if (isFirstLogin) {
              setWelcomeMessage("Welcome Onboard!");
              markNotFirstLogin();
            } else {
              setWelcomeMessage("Welcome Back!");
            }
            
            // Fetch location if available
            try {
              const location = await Location.getCurrentPositionAsync({
                accuracy: Location.Accuracy.Balanced,
                timeInterval: 5000,
                distanceInterval: 0,
              });
              const { latitude, longitude } = location.coords;
              const address = await Location.reverseGeocodeAsync({ latitude, longitude });
              if (address[0]) {
                const locationText = `${address[0].city || address[0].subregion || address[0].region || "Unknown"}`;
                setUserLocation(locationText);
              }
            } catch (error: any) {
              console.log("Error fetching location:", error.message);
              setUserLocation("Location unavailable");
            }
            
            setShowWelcomeModal(true);
            return;
          }

          // Show permission modals for those not granted
          if (!hasNotification) {
            setShowNotificationPermission(true);
          } else if (!hasLocation) {
            setShowLocationPermission(true);
          } 
          // else if (!hasCamera) {
          //   setShowCameraPermission(true);
          // }
        } catch (error) {
          console.log("Error checking permissions:", error);
          // If error checking, show permission modals anyway
          setShowNotificationPermission(true);
        }
      };

      const timer = setTimeout(() => {
        checkPermissionsAndShow();
      }, 500); // Small delay for smooth transition
      return () => clearTimeout(timer);
    }
  }, [justLoggedIn]);

  // Permission handlers
  const handleNotificationPermission = async () => {
    try {
      await Notifications.requestPermissionsAsync();
    } catch (error) {
      console.log("Notification permission error:", error);
    }
    setShowNotificationPermission(false);
    setTimeout(() => {
      setShowLocationPermission(true);
    }, 300);
  };

  const handleLocationPermission = async () => {
    setShowLocationPermission(false);
    try {
      const result = await Location.requestForegroundPermissionsAsync();
      if (result.granted) {
        (async () => {
          try {
            const isEnabled = await Location.hasServicesEnabledAsync();
            if (!isEnabled) {
              setUserLocation("Enable GPS");
            } else {
              const location = await Location.getCurrentPositionAsync({
                accuracy: Location.Accuracy.Balanced,
                timeInterval: 5000,
                distanceInterval: 0,
              });
              const { latitude, longitude } = location.coords;
              const address = await Location.reverseGeocodeAsync({ latitude, longitude });
              if (address[0]) {
                const locationText = `${address[0].city || address[0].subregion || address[0].region || "Unknown"}`;
                setUserLocation(locationText);
              }
            }
          } catch (locationError: any) {
            setUserLocation("GPS unavailable");
          }
        })();
      }
    } catch (error) {
      console.log("Location permission error:", error);
    }
    // setTimeout(() => {
    //   setShowCameraPermission(true);
    // }, 300);
  };

  // const handleCameraPermission = async () => {
  //   try {
  //     await Camera.requestCameraPermission();
  //   } catch (error) {
  //     console.log("Camera permission error:", error);
  //   }
  //   setShowCameraPermission(false);
    
  //   if (isFirstLogin) {
  //     setWelcomeMessage("Welcome Onboard!");
  //     markNotFirstLogin();
  //   } else {
  //     setWelcomeMessage("Welcome Back!");
  //   }
  //   setShowWelcomeModal(true);
  // };

  const skipNotificationPermission = () => {
    setShowNotificationPermission(false);
    setTimeout(() => {
      setShowLocationPermission(true);
    }, 300);
  };

  const skipLocationPermission = () => {
    setShowLocationPermission(false);
    // setTimeout(() => {
    //   setShowCameraPermission(true);
    // }, 300);
  };

  // const skipCameraPermission = () => {
  //   setShowCameraPermission(false);
  //   if (isFirstLogin) {
  //     setWelcomeMessage("Welcome Onboard!");
  //     markNotFirstLogin();
  //   } else {
  //     setWelcomeMessage("Welcome Back!");
  //   }
  //   setShowWelcomeModal(true);
  // };



  if (isProfileLoading && !profileData) {
    return (
       <View className="flex-1 items-center justify-center bg-gray-50">
       <Text className="text-sm text-gray-900 mb-2 font-bold">Memuat...</Text>
        <ActivityIndicator size="large" color="#1E57E2" />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-white">
      {/* Permission Modals */}
      <PermissionModal
        visible={showNotificationPermission}
        type="notification"
        onEnable={handleNotificationPermission}
        onMaybeLater={skipNotificationPermission}
      />
      
      <PermissionModal
        visible={showLocationPermission}
        type="location"
        onEnable={handleLocationPermission}
        onMaybeLater={skipLocationPermission}
      />
      
      {/* <PermissionModal 
         visible={showCameraPermission}
         type="camera"
         onEnable={handleCameraPermission}
         onMaybeLater={skipCameraPermission}
       />
       */}
      <SuccessModal
        visible={showWelcomeModal}
        message={welcomeMessage}
        onClose={() => setShowWelcomeModal(false)}
      />

      <ScrollView
        className="flex-1"
        refreshControl={
          <RefreshControl refreshing={isRefetching} onRefresh={refetch} />
        }
        contentContainerStyle={{ paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="px-6 pt-12 pb-6">
          {/* Header Section */}
          <View className="flex-row justify-between items-start mb-6">
            {/* Left Column: Avatar + Info */}
            <View>
              {/* Avatar Box */}
              <TouchableOpacity 
                onPress={() => router.push("/(tabs)/profile")}
                className="w-16 h-16 bg-gray-200 rounded-xl mb-3 overflow-hidden border border-gray-100 items-center justify-center"
              >
                {profileData?.avatar ? (
                  <Image
                    source={{ uri: profileData.avatar }}
                    className="w-full h-full"
                    resizeMode="cover"
                  />
                ) : (
                  // <Ionicons name="person" size={32} color="#9CA3AF" />
                   <Image 
                      source={require('@/assets/images/person.png')}
                      className="w-12 h-12" 
                      resizeMode="contain" 
                    />
                )}
              </TouchableOpacity>
              
              {/* Date */}
              <Text className="text-gray-500 text-xs mb-1">{formattedDate}</Text>
              
              {/* Name */}
              <Text className="text-xl font-extrabold text-gray-900 leading-tight">
                {user?.fullName || "Employee"}
              </Text>
              
              {/* Status */}
              <View className="flex-row items-center mt-1">
                <Animated.View 
                  className={`w-3 h-3 mt-[2px] rounded-full ${user?.status === "On Duty" ? 
                  "bg-red-500" : user?.status === "Available" ? "bg-green-500" : user?.status === "Istirahat" ? 
                  "bg-yellow-500" : "bg-red-500"}`} 
                  style={{ opacity: blinkAnim }}
                 />
                <Text className="text-black font-medium tracking-tight mx-2">
                {user?.status || "Sedang Bekerja"}
                </Text>
                {/* 
                  Status Color Mapping:
                  - On Duty: Red (bg-red-500)
                  - Available: Green (bg-green-500)
                  - Istirahat: Yellow (bg-yellow-500)
                  - Tidak Masuk: Black (bg-black)
                 */}
                
              </View>
            </View>

            {/* Right Column: Location + Notification */}
            <View className="items-end">
              {/* Location Pill */}
              <View className="bg-white border border-gray-200 rounded-full px-3 py-1 mb-10 shadow-sm flex-row items-center">
                 <Ionicons name="location-sharp" size={12} color="#EF4444" style={{ marginRight: 4 }} />
                <Text className="text-gray-700 text-xs font-bold">{userLocation}</Text>
              </View>

              {/* Notification Bell */}
              <TouchableOpacity
                onPress={() => router.push("/features/notifications/notifications")}
                className="relative p-1"
              >
                <Ionicons name="notifications-outline" size={28} color="#000" />
                {/* Badge simulation */}
                <View className="absolute top-1 right-1 bg-red-500 rounded-full w-2.5 h-2.5 border border-white" />
              </TouchableOpacity>
            </View>
          </View>

          {/* Inventory Card */}
          {/* <View className="mb-6">
             <Text className="text-gray-500 text-xs font-semibold mb-2 ml-1">Inventory</Text>
             <TouchableOpacity 
                activeOpacity={0.9}
                className="bg-gray-50 border border-gray-300 rounded-2xl p-5 shadow-sm flex-row justify-between items-center"
                onPress={() => router.push("/(tabs)/catalog")}
             >
                <View className="flex-1 pr-4">
                  <Text className="text-xl font-bold text-black leading-tight">
                    Katalog Gudang
                  </Text>
                </View>
                <View className="bg-[#1E57E2] rounded-2xl p-4 w-14 h-14 items-center justify-center">
                   <Ionicons name="book" size={24} color="white" />
                </View>
             </TouchableOpacity>
          </View> */}

         <View className="-mx-6 mb-6">
          <FlatList
            data={KATALOG_GUDANG_SLIDES}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            keyExtractor={(item) => item.id}
            onScroll={(event) => {
              const offsetX = event.nativeEvent.contentOffset.x;
              const index = Math.round(offsetX / SCREEN_WIDTH);
              setActiveBannerIndex(index);
            }}
            scrollEventThrottle={16}
            renderItem={({ item }) => (
              <View style={{ width: SCREEN_WIDTH }} className="px-6">
                <TouchableOpacity 
                  onPress={() => router.push(item.link as any)}
                  activeOpacity={0.9}
                >
                  <LinearGradient
                    colors={item.gradient}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    className="p-5 flex-row items-center justify-between h-40"
                    style={{
                      borderRadius: 24,
                      shadowColor: item.gradient[1],
                      shadowOffset: { width: 0, height: 8 },
                      shadowOpacity: 0.3,
                      shadowRadius: 12,
                      elevation: 8
                    }}
                  >
                    {/* Left: Warehouse Icon */}
                    <View className="mr-4">
                      <View className="bg-white/20 rounded-2xl p-3">
                        <Ionicons name="cube-outline" size={48} color="#FFFFFF" />
                      </View>
                    </View>

                    {/* Center: Text Content */}
                    <View className="flex-1">
                      <Text className="text-white/80 text-xs font-semibold mb-1">
                        {item.title}
                      </Text>
                      <Text className="text-white text-xl font-bold mb-3 leading-tight">
                        {item.description}
                      </Text>
                      <View className="bg-white rounded-xl px-4 py-2 self-start">
                        <Text className="text-blue-600 font-bold text-sm">
                          {item.buttonText}
                        </Text>
                      </View>
                    </View>

                    {/* Right: Arrow */}
                    <View className="bg-white/20 rounded-full p-2">
                      <Ionicons name="chevron-forward" size={20} color="#FFFFFF" />
                    </View>
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            )}
          />

          {/* Pagination Dots */}
          <View className="flex-row justify-center mt-3 space-x-4">
            {KATALOG_GUDANG_SLIDES.map((_, index) => (
              <View
                key={index}
                className={`h-2 rounded-full transition-all ${
                  index === activeBannerIndex ? "w-6 bg-blue-600" : "w-2 bg-gray-300"
                }`}
              />
            ))}
          </View>
        </View>

          {/* Menu Grid */}
          <View className="flex-row flex-wrap justify-between gap-y-4">
             {/* Entry Motorbike */}
             <TouchableOpacity 
                className="w-[48%] border border-gray-200 rounded-2xl p-4 aspect-[1.1] justify-between"
                onPress={() => router.push("/features/form/masuk-gudang")}
             >
              <View className="items-center justify-center flex-1">
                {/* <MaterialIcons name="store" size={72} color="#21547aff" /> */}
                 <Image 
                  source={require('@/assets/images/store.png')}
                  className="w-36 h-36" 
                  resizeMode="contain" 
                />
              <Text className="font-bold text-gray-900 text-base">Informasi Dealer</Text>
              </View>
                
             </TouchableOpacity>

             {/* Send Motorbike */}
             <TouchableOpacity 
               className="w-[48%] border border-gray-200 rounded-2xl p-4 aspect-[1.1] justify-between"
                onPress={() => Alert.alert("Coming Soon", "This feature is under development.")}
             >
               <View className="items-center justify-center flex-1">
                {/* <MaterialIcons name="emoji-people" size={72} color="#136e64ff" /> */}
                 <Image 
                  source={require('@/assets/images/customer.png')}
                  className="w-36 h-36" 
                  resizeMode="contain" 
                />
                <Text className="font-bold text-gray-900 text-base leading-5">Informasi Pembeli</Text>
               </View>
                
             </TouchableOpacity>

             {/* Loading Form */}
             <TouchableOpacity 
                className="w-[48%] border border-gray-200 rounded-2xl p-4 aspect-[1.1] justify-between"
                onPress={() => router.push("/(tabs)/form")}
             >
               <View className="items-center justify-center flex-1">
                  {/* <MaterialIcons name="edit-document" size={72} color="#96470fff" /> */}
                  <Image 
                    source={require('@/assets/images/forms.png')}
                    className="w-36 h-36" 
                    resizeMode="contain" 
                  />
                <Text className="font-bold text-gray-900 text-base leading-5">Formulir Perizinan</Text>
               </View>
             </TouchableOpacity>

             {/* Travel Permit */}
             <TouchableOpacity 
               className="w-[48%] border border-gray-200 rounded-2xl p-4 aspect-[1.1] justify-between"
                onPress={() => router.push("/features/warehouse" as any)}
             >
               <View className="items-center justify-center flex-1">
                {/* <MaterialIcons name="warehouse" size={72} color="#343547ff" /> */}
                  <Image 
                    source={require('@/assets/images/warehouse.png')}
                    className="w-36 h-36" 
                    resizeMode="cover" 
                  />
                <Text className="font-bold text-gray-900 text-base leading-5">Data Gudang</Text>
               </View>
             </TouchableOpacity>
          </View>

        </View>
      </ScrollView>
    </View>
  );
}
