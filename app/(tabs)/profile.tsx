import { LogoutModal } from "@/components/LogoutModal";
import { useLogout, useProfile } from "@/hooks/useProfile";
import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  Image,
  ScrollView,
  Text,
  TouchableOpacity,
  View
} from "react-native";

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

  // if (isLoading && !data) {
  //   return (
  //     <View className="flex-1 items-center justify-center bg-gray-50">
  //       <Text className="text-sm text-gray-900 mb-2 font-bold">Memuat...</Text>
  //       <ActivityIndicator size="large" color="#1E57E2" />
  //     </View>
  //   );
  // }

  const profile = data ?? {
    fullName: "John Doe",
    role: "Admin Export",
    email: "john.doe@example.com",
    avatar: undefined,
    position: "Admin Export",
    status: "Sedang Bekerja",
  };

  return (
    <View className="flex-1 bg-gray-50">
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Header Section */}
        <LinearGradient
          colors={['#1E57E2', '#18367F']}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={{
            paddingBottom: 32,
            paddingTop: 48,
            borderBottomLeftRadius: 40,
            borderBottomRightRadius: 40,
            marginBottom: 24,
          }}
        >
          <View className="px-5">
            {/* Top Bar Navigation */}
            <View className="flex-row justify-end mb-4">
              <TouchableOpacity
                onPress={() => router.push("/features/profile/MenuEdit")}
                className="p-2"
              >
                <View className="flex-row items-center">
                    {/* <Text className="text-white text-md font-medium mr-2">Edit</Text> */}
                  <MaterialIcons name="edit" size={26} color="white" className="pb-0.5"/>
                </View>
              </TouchableOpacity>
            </View>

            {/* Centered Profile Info */}
            <View className="items-center">
              <View className="w-28 h-28 mb-4 rounded-full border-4 border-gray-50 shadow-sm overflow-hidden bg-gray-100 items-center justify-center">
                {profile.avatar ? (
                  <Image
                    source={{ uri: profile.avatar }}
                    className="w-full h-full"
                    resizeMode="cover"
                  />
                ) : (
                  // <Ionicons name="person" size={48} color="#9CA3AF" />
                   <Image 
                      source={require('@/assets/images/person.png')}
                      className="w-20 h-20" 
                      resizeMode="contain" 
                    />
                )}
              </View>
              <Text className="text-lg font-bold text-white text-center mb-1">
                {profile.fullName}
              </Text>
              <Text className="text-white text-md text-center">
                {profile.position || profile.role}
              </Text>
              {profile.status && (
                <View className="flex-row items-center mt-2 bg-white/10 px-3 py-1 rounded-full">
                  <View 
                    className={`w-2 h-2 rounded-full mr-2 ${
                      profile.status === "On Duty" || profile.status === "Sedang Bekerja" ? "bg-red-500" : 
                      profile.status === "Available" ? "bg-green-500" : 
                      profile.status === "Istirahat" ? "bg-yellow-500" : "bg-gray-400"
                    }`}
                  />
                  <Text className="text-white text-xs font-medium">
                    {profile.status}
                  </Text>
                </View>
              )}
             {/* <Text className="text-gray-400 text-sm text-center mt-1">
                Jakarta Warehouse
              </Text> */}
            </View>
          </View>
        </LinearGradient>

        <View className="px-5 pb-8">
          {/* Blue Banner */}
          <LinearGradient
            colors={["#1E57E2", "#18367F"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{
              borderBottomLeftRadius: 20,
              borderBottomRightRadius: 20,
              borderTopLeftRadius: 20,
              borderTopRightRadius: 20,
            }}
            className="p-5 mb-6 shadow-md"
          >
            <View className="flex-row justify-between items-center">
              <View className="flex-1 mr-4 ">
                <Text className="text-white font-bold text-lg mb-1">
                  Peforma Harian
                </Text>
                <Text className="text-blue-100 text-sm leading-5">
                  Cek aktivitas dan status gudang harian Anda.
                </Text>
              </View>
              <View className="bg-white/20 p-2 rounded-full">
                <Ionicons name="stats-chart" size={24} color="white" />
              </View>
            </View>
          </LinearGradient>

          {/* Stats Section (Horizontal) */}
          <View className="mb-6">
            <View className="flex-row justify-between items-center mb-3">
              <Text className="text-lg font-bold text-gray-900">Ringkasan Aktifitas</Text>
            </View>
            
            {/* Horizontal Stats Card */}
            <View className="bg-white rounded-2xl p-4 flex-row justify-between items-center shadow-sm border border-gray-100">
              
              {/* Done */}
              <View className="items-center flex-1 border-r border-gray-100">
                <Text className="text-2xl font-bold text-gray-900 mb-1">100</Text>
                 <Text className="text-xs text-green-600 font-medium bg-green-50 px-2 py-0.5 rounded-full">
                   Pekerjaan Selesai
                 </Text>
              </View>

              {/* Waiting */}
              <View className="items-center flex-1 border-r border-gray-100">
                <View className="flex-row items-start">
                   <Text className="text-2xl font-bold text-gray-900 mb-1">54</Text>
                   {/* <Text className="text-[10px] text-red-500 font-bold ml-0.5 mt-1">+4</Text> */}
                </View>
                 <Text className="text-xs text-orange-600 font-medium bg-orange-50 py-0.5 rounded-full">
                   Menunggu Konfirmasi
                 </Text>
              </View>

               {/* Incomplete */}
              <View className="items-center flex-1">
                <View className="flex-row items-start">
                   <Text className="text-2xl font-bold text-gray-900 mb-1">6</Text>
                   {/* <Text className="text-[10px] text-red-500 font-bold ml-0.5 mt-1">+1</Text> */}
                </View>
                 <Text className="text-xs text-red-600 font-medium bg-red-50 px-2 py-0.5 rounded-full">
                   Bermasalah
                 </Text>
              </View>

            </View>
          </View>

          {/* Account Settings */}
          <Text className="text-lg font-bold text-gray-900 mb-3">
            Pengaturan Akun
          </Text>

           <View className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100">
             <TouchableOpacity
                className="p-4 flex-row items-center border-b border-gray-50 active:bg-gray-50"
                onPress={() => setShowLogoutModal(true)}
              >
                <View className="w-10 h-10 rounded-full bg-red-50 items-center justify-center mr-4">
                  <Ionicons name="log-out-outline" size={22} color="#EF4444" />
                </View>
                <View className="flex-1">
                  <Text className="text-gray-900 font-semibold text-base mb-0.5">Keluar</Text>
                  <Text className="text-gray-500 text-xs">Keluar dari akun</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color="black" />
              </TouchableOpacity>
           </View>

           <View className="mt-4 flex-row justify-center items-center opacity-30">
              <Text className="text-gray-900 text-xs">Versi 1.0.0</Text>
           </View>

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
