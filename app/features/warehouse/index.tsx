import { useWarehouses } from "@/hooks/useWarehouse";
import { WarehouseInfo } from "@/lib/types/warehouse";
import { useLocationStore } from "@/store/locationStore";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React from "react";
import {
  ActivityIndicator,
  Linking,
  Platform,
  RefreshControl,
  ScrollView,
  Text,
  TouchableOpacity,
  View
} from "react-native";
import MapView, { Marker, PROVIDER_GOOGLE } from "react-native-maps";
import { SafeAreaView } from "react-native-safe-area-context";

export default function WarehouseScreen() {
  const { userLocation } = useLocationStore();
  const { data: warehouses, isLoading, refetch } = useWarehouses();

  const openInMaps = (latitude: number, longitude: number, label: string) => {
    // Use Google Maps URL for iOS to ensure it opens in Google Maps (web or app)
    // Use geo: intent for Android which defaults to Google Maps
    const latLng = `${latitude},${longitude}`;
    const url = Platform.select({
      ios: `https://www.google.com/maps/search/?api=1&query=${latLng}`,
      android: `geo:0,0?q=${latLng}(${label})`,
    });

    if (url) {
      Linking.openURL(url);
    }
  };

  const renderWarehouseCard = (warehouse: WarehouseInfo) => (
    <TouchableOpacity
      key={warehouse.id}
      activeOpacity={0.9}
      onPress={() => router.push(`/features/warehouse/detail?id=${warehouse.id}` as any)}
      className="bg-white rounded-xl border border-gray-200 overflow-hidden mb-4 shadow-sm"
    >
      {/* Map Preview Header */}
      {/* Map Preview Header - Interactive Map (Lite Mode) */}
      <View className="h-32 bg-gray-100 relative overflow-hidden">
        {warehouse.coordinates ? (
            <MapView
                provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
                style={{ width: '100%', height: '100%' }}
                initialRegion={{
                    latitude: warehouse.coordinates.latitude,
                    longitude: warehouse.coordinates.longitude,
                    latitudeDelta: 0.005,
                    longitudeDelta: 0.005,
                }}
                liteMode={true} // Important for performance in lists on Android
                scrollEnabled={false}
                zoomEnabled={false}
                pitchEnabled={false}
                rotateEnabled={false}
                pointerEvents="none" // Pass touches through to the card
            >
                <Marker
                    coordinate={{
                        latitude: warehouse.coordinates.latitude,
                        longitude: warehouse.coordinates.longitude,
                    }}
                />
            </MapView>
        ) : (
             <View className="absolute inset-0 items-center justify-center bg-gray-100">
                <Ionicons name="map-outline" size={32} color="#9CA3AF" />
            </View>
        )}
      </View>

      {/* Warehouse Info - Google Maps Style */}
      <View className="p-4">
        {/* Title and Rating */}
        <View className="flex-row justify-between items-start mb-1">
             <View className="flex-1 mr-2">
                <Text className="text-lg font-bold text-gray-900 leading-6">
                    {warehouse.name}
                </Text>
                {/* Rating */}
                 {/* {warehouse.rating && (
                    <View className="flex-row items-center mt-1">
                        <Text className="text-sm font-bold text-gray-900 mr-1">{warehouse.rating}</Text>
                        <View className="flex-row">
                            {[1, 2, 3, 4, 5].map((star) => (
                                <Ionicons key={star} name="star" size={12} color="#FBBF24" />
                            ))}
                        </View>
                        <Text className="text-xs text-gray-500 ml-1">({warehouse.reviewCount})</Text>
                    </View>
                )} */}
             </View>
             {/* Open in Maps Button */}
             {warehouse.coordinates && (
                 <TouchableOpacity 
                    onPress={() => openInMaps(warehouse.coordinates!.latitude, warehouse.coordinates!.longitude, warehouse.name)}
                    className="bg-blue-50 p-2 rounded-full"
                 >
                     <Ionicons name="navigate" size={20} color="#2563EB" />
                 </TouchableOpacity>
             )}
        </View>

        {/* Address */}
        <View className="flex-row items-start mb-3">
             <Ionicons name="location" size={14} color="#ff0000" style={{ marginTop: 2 }} />
             <Text className="text-sm text-gray-600 ml-1 flex-1 leading-5">
                {warehouse.location}
            </Text>
        </View>

         {/* Quick Actions / Stats Summary */}
         <View className="flex-row border-t border-gray-100 pt-3 mt-1">
            <View className="flex-1 items-center border-r border-gray-100">
                <Text className="text-sm font-semibold text-black mb-0.5">Kapasitas</Text>
                <Text className="text-sm font-semibold text-green-600">{warehouse.totalCapacity} Unit</Text>
            </View>
            <View className="flex-1 items-center border-r border-gray-100">
                <Text className="text-sm font-semibold text-black mb-0.5">Stok</Text>
                <Text className="text-sm font-semibold text-green-600">{warehouse.availableStock} Unit</Text>
            </View>
            <TouchableOpacity 
                onPress={() => router.push(`/features/warehouse/detail?id=${warehouse.id}` as any)}
                className="flex-1 items-center"
            >
                <Text className="text-sm text-black font-semibold mb-0.5">Lihat</Text>
                <Text className="text-sm text-black font-semibold">Detail</Text>
            </TouchableOpacity>
         </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView className="flex-1 bg-white" edges={['top']}>
      {/* Header */}
      <View className="flex-row items-center justify-between px-5 py-4 border-b border-gray-100">
        <View className="flex-row items-center">
          <TouchableOpacity onPress={() => router.back()} className="mr-3">
            <Ionicons name="arrow-back" size={24} color="#1F2937" />
          </TouchableOpacity>
          <Text className="text-2xl font-bold text-gray-900">Data Gudang</Text>
        </View>

        <View className="bg-white border border-gray-200 rounded-full px-3 py-1 shadow-sm flex-row items-center">
          <Ionicons name="location" size={12} color="#EF4444" style={{ marginRight: 4 }} />
          <Text className="text-gray-700 text-xs font-bold">{userLocation}</Text>
        </View>
      </View>

      {/* Content */}
      {isLoading ? (
        <View className="flex-1 items-center justify-center">
          <Text className="text-sm text-gray-900 mb-2 font-bold">Memuat...</Text>
          <ActivityIndicator size="large" color="#1E57E2" />
        </View>
      ) : (
        <ScrollView
          className="flex-1"
          contentContainerStyle={{ padding: 20 }}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={isLoading} onRefresh={refetch} />
          }
        >
          {/* Info Banner */}
          <View className="bg-blue-50 rounded-xl p-4 mb-5 border border-blue-100">
            <View className="flex-row items-start">
              <Ionicons name="information-circle" size={24} color="#2563EB" />
              <View className="flex-1 ml-3">
                <Text className="text-sm font-semibold text-blue-900 mb-1">
                  Informasi Gudang CBR Motor
                </Text>
                <Text className="text-xs text-blue-700 leading-5">
                  Pilih gudang untuk melihat detail inventaris, stok motor, aksesoris, dan informasi pengelola gudang.
                </Text>
              </View>
            </View>
          </View>

          {/* Warehouse Cards */}
          {warehouses && warehouses.length > 0 ? (
            warehouses.map(renderWarehouseCard)
          ) : (
            <View className="items-center justify-center py-20">
              <Ionicons name="business-outline" size={64} color="#D1D5DB" />
              <Text className="text-gray-400 mt-4">Tidak ada data gudang</Text>
            </View>
          )}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}
