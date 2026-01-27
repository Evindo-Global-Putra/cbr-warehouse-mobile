import { PermissionModal } from "@/components/PermissionModal";
import { SuccessModal } from "@/components/SuccessModal";
import { useProfile } from "@/hooks/useProfile";
import { useAuthStore } from "@/store/authStore";
import { Ionicons } from "@expo/vector-icons";
import Fontisto from "@expo/vector-icons/Fontisto";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import * as Location from "expo-location";
import * as Notifications from "expo-notifications";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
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
  const [showCameraPermission, setShowCameraPermission] = useState(false);
  const [userLocation, setUserLocation] = useState<string>("Jakarta"); // Default fallback
  const [welcomeMessage, setWelcomeMessage] = useState("Welcome back!");

  const { data: profileData, isLoading: isProfileLoading, refetch: refetchProfile } = useProfile();
  
  // Date Formatting
  const currentDate = new Date();
  const dateOptions: Intl.DateTimeFormatOptions = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' };
  const formattedDate = currentDate.toLocaleDateString('en-GB', dateOptions);

  // Show permission modals first, then welcome modal on first mount after login
  const justLoggedIn = useAuthStore((state) => state.justLoggedIn);
  const clearJustLoggedIn = useAuthStore((state) => state.clearJustLoggedIn);
  const isFirstLogin = useAuthStore((state) => state.isFirstLogin);
  const markNotFirstLogin = useAuthStore((state) => state.markNotFirstLogin);
  const user = useAuthStore((state) => state.user);
  
  const [isRefetching, setIsRefetching] = useState(false);
  
  const refetch = async () => {
      setIsRefetching(true);
      await refetchProfile();
      // Simulate dashboard refresh
      setTimeout(() => setIsRefetching(false), 1000);
  };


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
          } else if (!hasCamera) {
            setShowCameraPermission(true);
          }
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
    setTimeout(() => {
      setShowCameraPermission(true);
    }, 300);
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
    setTimeout(() => {
      setShowCameraPermission(true);
    }, 300);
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
       <Text className="text-sm text-gray-900 mb-2 font-bold">Loading...</Text>
        <ActivityIndicator size="large" color="#000" />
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
                  <Ionicons name="person" size={32} color="#9CA3AF" />
                )}
              </TouchableOpacity>
              
              {/* Date */}
              <Text className="text-gray-500 text-xs mb-1">{formattedDate}</Text>
              
              {/* Name */}
              <Text className="text-xl font-extrabold text-gray-900 leading-tight">
                {user?.fullName || "Employee"}
              </Text>
              
              {/* Status */}
              <Text className="text-gray-600 font-medium tracking-tight">
                is On Duty <Text className="text-green-500 font-bold">|</Text>
              </Text>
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
          <View className="mb-6">
             <Text className="text-gray-500 text-xs font-semibold mb-2 ml-1">Inventory</Text>
             <TouchableOpacity 
                activeOpacity={0.9}
                className="bg-white border border-[#3B82F6] rounded-2xl p-5 shadow-sm flex-row justify-between items-center"
                onPress={() => router.push("/(tabs)/catalog")}
             >
                <View className="flex-1 pr-4">
                  <Text className="text-2xl font-bold text-gray-900 leading-tight">
                    Catalogue Warehouse
                  </Text>
                </View>
                <View className="bg-gray-900 rounded-2xl p-4 w-14 h-14 items-center justify-center">
                   <Ionicons name="book" size={24} color="white" />
                </View>
             </TouchableOpacity>
          </View>

          {/* Menu Grid */}
          <View className="flex-row flex-wrap justify-between gap-y-4">
             {/* Entry Motorbike */}
             <TouchableOpacity 
                className="w-[48%] bg-white border border-[#3B82F6] rounded-2xl p-4 aspect-[1.1] justify-between shadow-sm"
                onPress={() => router.push("/features/form/masuk-gudang/index")}
             >
                <Fontisto name="motorcycle" size={50} color="#000" />
                <Text className="font-bold text-gray-900 text-base leading-5">Entry{"\n"}Motorbike</Text>
             </TouchableOpacity>

             {/* Send Motorbike */}
             <TouchableOpacity 
                className="w-[48%] bg-white border border-[#3B82F6] rounded-2xl p-4 aspect-[1.1] justify-between shadow-sm"
                onPress={() => Alert.alert("Coming Soon", "This feature is under development.")}
             >
                <MaterialIcons name="delivery-dining" size={50} color="#000" />
                <Text className="font-bold text-gray-900 text-base leading-5">Send{"\n"}Motorbike</Text>
             </TouchableOpacity>

             {/* Loading Form */}
             <TouchableOpacity 
                className="w-[48%] bg-white border border-[#3B82F6] rounded-2xl p-4 aspect-[1.1] justify-between shadow-sm"
                onPress={() => router.push("/(tabs)/form")}
             >
                  <MaterialIcons name="edit-document" size={50} color="#000" />
                <Text className="font-bold text-gray-900 text-base leading-5">Clearance{"\n"}Form</Text>
             </TouchableOpacity>

             {/* Travel Permit */}
             <TouchableOpacity 
                className="w-[48%] bg-white border border-[#3B82F6] rounded-2xl p-4 aspect-[1.1] justify-between shadow-sm"
                onPress={() => router.push("/(tabs)")}
             >
                <MaterialIcons name="warehouse" size={50} color="#000" />
                <Text className="font-bold text-gray-900 text-base leading-5">Warehouse{"\n"}Stock</Text>
             </TouchableOpacity>
          </View>

        </View>
      </ScrollView>
    </View>
  );
}
