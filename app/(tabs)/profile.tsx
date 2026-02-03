import { LogoutModal } from "@/components/LogoutModal";
import { useLogout, useProfile } from "@/hooks/useProfile";
import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Image,
  ScrollView,
  Text,
  TouchableOpacity,
  View
} from "react-native";

type MenuItem = {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  subtitle: string;
  color: string;
  iconColor: string;
  onPress?: () => void;
};

export default function ProfileScreen() {
  const router = useRouter();
  const { data, isLoading, refetch } = useProfile();
  const logoutMutation = useLogout();
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  const handleLogout = async () => {
    try {
      await logoutMutation.mutateAsync();
      setShowLogoutModal(false);
    } catch (error) {
      // Error handling is done in mutation
    }
  };

  const menuItems: MenuItem[] = [
    {
      icon: "person-outline",
      title: "Edit Profile",
      subtitle: "Update your personal information",
      color: "bg-blue-100",
      iconColor: "#3B82F6",
      onPress: () => router.push("/features/profile/MenuEdit"),
    },
    {
      icon: "log-out-outline",
      title: "Logout",
      subtitle: "Sign out from your account",
      color: "bg-red-100",
      iconColor: "#EF4444",
      onPress: () => setShowLogoutModal(true),
    },
  ];

  if (isLoading && !data) {
    return (
      <View className="flex-1 items-center justify-center bg-gray-50">
       <Text className="text-sm text-gray-900 mb-2 font-bold">Loading...</Text>
        <ActivityIndicator size="large" color="#1E57E2" />
      </View>
    );
  }

  const profile = data ?? {
    fullName: "Setya Achsanul Arief",
    role: "Admin Export",
    email: "john.doe@example.com",
    avatar: undefined,
    position: "Admin Export",
  };

  return (
    <View className="flex-1 bg-white">
      {/* Header */}
      <View className="bg-white pt-12 pb-6 px-5 shadow-sm">
        <Text className="text-2xl font-bold text-gray-900 mb-6">Profile</Text>

        {/* Profile Card */}
        <View className="bg-white border border-[#3B82F6] rounded-2xl p-6 mb-4">
          <View className="flex-row items-center">
            <View className="w-20 h-20 bg-[#3B82F6] rounded-full items-center justify-center mr-4 overflow-hidden">
              {profile.avatar ? (
                <Image
                  source={{ uri: profile.avatar }}
                  className="w-full h-full"
                  resizeMode="cover"
                />
              ) : (
                <Ionicons name="person" size={40} color="white" />
              )}
            </View>
            <View className="flex-1">
              <Text className="text-black text-xl font-bold mb-1">
                {profile.fullName}
              </Text>
              <Text className="text-black text-sm mb-1">
                {profile.position || profile.role}
              </Text>
              <View className="flex-row items-center">
                <Text className="text-black text-sm">
                  {/* {profile.email} */}
                  Jakarta Warehouse
                </Text>
              </View>
            </View>
          </View>
        </View>
      </View>

      {/* Menu Items */}
      <ScrollView
        className="flex-1 pt-4"
        // refreshControl={
        //   <RefreshControl refreshing={isLoading} onRefresh={refetch} />
        // }
      >
        <View className="px-5 pb-8">
          {/* Stats Section */}
          <Text className="text-lg font-bold text-gray-900 mb-3">
            Daily Information
          </Text>
          <View className="mb-6 space-y-3">
            {/* Task Done */}
            <View className="bg-white border border-[#1B573D] rounded-xl p-4 flex-row items-center justify-between">
            
              <View>
                 <Text className="text-[10px] text-gray-500 justify-left text-left font-medium mb-1">Achievements</Text>
                 <Text className="text-lg font-bold text-gray-900">Task Done</Text>
              </View>
              <View className="items-end">
                 {/* <View className="w-6 h-6 rounded-full border border-gray-900 items-center justify-center mb-1">
                    <Ionicons name="checkmark" size={16} color="black" />
                 </View> */}
                   <MaterialIcons name="check-circle" size={24} color="#1B573D" />
                 <Text className="text-2xl font-bold text-gray-900">100</Text>
              </View>
            </View>

            {/* Waiting Confirmation */}
            <View className="bg-white border border-[#3B82F6] rounded-xl p-4 mt-3 flex-row items-center justify-between">
              <View>
                 <Text className="text-[10px] text-gray-500 font-medium mb-1">Pending</Text>
                 <Text className="text-lg font-bold text-gray-900">Waiting Confirmation</Text>
              </View>
              <View className="items-end">
                 {/* <View className="items-center justify-center mb-1">
                    <Ionicons name="alert-circle-outline" size={24} color="black" />
                 </View> */}
                  <MaterialIcons name="error" size={24} color="#911A1A" />
                 <Text className="text-2xl font-bold text-gray-900">54</Text>
              </View>
            </View>

            {/* Task Incomplete */}
            <View className="bg-white border border-[#3B82F6] rounded-xl p-4 mt-3 flex-row items-center justify-between">
              <View>
                 <Text className="text-[10px] text-gray-500 font-medium mb-1">Need Confirmation</Text>
                 <Text className="text-lg font-bold text-gray-900">Task Incomplete</Text>
              </View>
              <View className="items-end">
                 {/* <View className="items-center justify-center mb-1">
                    <Ionicons name="close-outline" size={24} color="black" />
                 </View> */}
                 <MaterialIcons name="close" size={24} color="#000" />
                 <Text className="text-2xl font-bold text-gray-900">4</Text>
              </View>
            </View>
          </View>

          {/* Account Settings */}
          <Text className="text-lg font-bold text-gray-900 mb-3">
            Account Settings
          </Text>
          {menuItems.map((item, index) => (
            <TouchableOpacity
              key={index}
              className="bg-white rounded-xl p-4 mb-3 shadow-sm border border-[#3B82F6] flex-row items-center"
              onPress={item.onPress}
              style={{ elevation: 2 }}
            >
              <View
                className={`${item.color} w-12 h-12 rounded-xl items-center justify-center mr-4`}
              >
                <Ionicons name={item.icon} size={24} color={item.iconColor} />
              </View>
              <View className="flex-1">
                <Text className="text-gray-900 font-semibold text-base mb-1">
                  {item.title}
                </Text>
                <Text className="text-gray-500 text-sm">{item.subtitle}</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      <LogoutModal
        visible={showLogoutModal}
        onClose={() => setShowLogoutModal(false)}
        onLogout={handleLogout}
        isLoading={logoutMutation.isPending}
      />
    </View>
  );
}
