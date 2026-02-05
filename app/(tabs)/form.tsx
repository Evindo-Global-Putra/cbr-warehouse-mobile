import { useMenuServices } from '@/hooks/useMenuServices';
import { DEFAULT_MENU_ITEMS } from '@/services/menu';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { ActivityIndicator, Image, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function FormScreen() {
  const { data, error, isLoading } = useMenuServices();

  const menuItems = error ? DEFAULT_MENU_ITEMS : (data || []);

  const navigateTo = (path: any) => {
    router.push(path);
  };

  return (
    <View className="flex-1 bg-white">
      <StatusBar style="light" />
      {/* Gradient Header */}
      <LinearGradient
        colors={['#1E57E2', '#18367F']}
        className="pb-5 rounded-b-[20px]"
      >
        <SafeAreaView edges={['top']} className="px-4 pt-5">
          <Text className="text-white text-xl font-bold text-center">Daftar Formulir</Text>
          {/* <View className="flex-row items-center gap-3">
            <TouchableOpacity 
              className="w-10 h-10 items-center justify-center bg-white/20 rounded-full"
              onPress={() => navigateTo("/(tabs)/scan")}
            >
              <Ionicons name="scan-outline" size={24} color="white" />
            </TouchableOpacity>

            <View className="flex-1 flex-row items-center bg-white rounded-lg px-3 h-10">
              <Ionicons name="search" size={20} color="#6B7280" className="mr-2" />
              <TextInput
                placeholder="Cari layanan..."
                placeholderTextColor="#9CA3AF"
                className="flex-1 text-sm text-gray-800"
              />
            </View>

            <TouchableOpacity 
              className="w-10 h-10 items-center justify-center bg-white/20 rounded-full"
              onPress={() => navigateTo("/(tabs)/profile")}
            >
              <Ionicons name="person-circle-outline" size={28} color="white" />
            </TouchableOpacity>
          </View> */}
        </SafeAreaView>
      </LinearGradient>

      <ScrollView 
        contentContainerClassName="pt-6 px-4 pb-24" 
        showsVerticalScrollIndicator={false}
      >
        {/* Menu Grid */}
        <View className="flex-row flex-wrap justify-between mb-6 pt-5">
          {isLoading ? (
               <View className="flex-1 items-center justify-center">
       <Text className="text-sm text-gray-900 mb-2 font-bold">Loading...</Text>
        <ActivityIndicator size="large" color="#1E57E2" />
      </View>
          ) : (
             menuItems.map((item) => (
              <TouchableOpacity 
                key={item.id} 
                className="w-[23%] items-center mb-5"
                onPress={() => item.path ? navigateTo(item.path) : null}
              >
                <View className="w-16 h-16 rounded-2xl items-center justify-center mb-2 bg-gray-50 overflow-hidden">
                  {item.image ? (
                    <Image 
                      source={item.image} 
                      className="w-full h-full" 
                      resizeMode="cover" 
                    />
                  ) : (
                    <View className="w-full h-full items-center justify-center bg-gray-100">
                      <Ionicons name={item.icon as any} size={24} color={item.color} />
                    </View>
                  )}
                </View>
                <Text className="text-[10px] text-gray-700 font-semibold text-center leading-3" numberOfLines={2}>
                  {item.name}
                </Text>
              </TouchableOpacity>
            ))
          )}
        </View>

        {/* Balance / TopUp Placeholder */}
        {/* <View className="flex-row items-center justify-between bg-white rounded-xl p-4 mb-6 border border-gray-200 shadow-sm">
          <View className="flex-1">
            <Text className="text-xs text-gray-500 mb-1">Balance</Text>
            <Text className="text-base font-bold text-gray-900">Rp 1.250.000</Text>
          </View>
          <View className="flex-row items-center gap-1.5 p-2 bg-blue-50 rounded-lg">
            <Ionicons name="add-circle" size={24} color="#1E57E2" />
            <Text className="text-xs font-semibold text-blue-600">Top Up</Text>
          </View>
        </View> */}

      
      </ScrollView>
    </View>
  );
}
