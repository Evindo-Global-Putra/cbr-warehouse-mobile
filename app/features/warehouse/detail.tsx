import { useWarehouseDetail } from "@/hooks/useWarehouse";
import { AccessoryInventory, CapacityDetail, MotorInventory, RecentActivity, WarehouseStaff } from "@/lib/types/warehouse";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Image,
  Linking,
  Platform,
  ScrollView,
  Text,
  TouchableOpacity,
  View
} from "react-native";
import MapView, { Marker, PROVIDER_GOOGLE } from "react-native-maps";
import { SafeAreaView } from "react-native-safe-area-context";

export default function WarehouseDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: warehouse, isLoading } = useWarehouseDetail(id || '');

  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    motors: true,
    accessories: false,
    staff: false,
    capacity: false,
    activities: false,
  });

  const toggleSection = (section: string) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  const renderMotorItem = (motor: MotorInventory) => (
    <View key={motor.id} className="flex-row items-center justify-between py-3 border-b border-gray-100">
      <View className="flex-1">
        <Text className="text-base font-semibold text-gray-900">{motor.type}</Text>
        <View className="flex-row items-center mt-1">
          <Text className="text-xs text-gray-500">{motor.brand}</Text>
          <View className="w-1 h-1 rounded-full bg-gray-400 mx-2" />
          <Text className="text-xs text-gray-500">{motor.year}</Text>
          {motor.color && (
            <>
              <View className="w-1 h-1 rounded-full bg-gray-400 mx-2" />
              <Text className="text-xs text-gray-500">{motor.color}</Text>
            </>
          )}
        </View>
      </View>
      <View className="bg-blue-50 rounded-full px-3 py-1 border border-blue-100">
        <Text className="text-sm font-bold text-blue-700">{motor.quantity}</Text>
      </View>
    </View>
  );

  const renderAccessoryItem = (accessory: AccessoryInventory) => (
    <View key={accessory.id} className="flex-row items-center justify-between py-3 border-b border-gray-100">
        <View className="w-12 h-12 rounded-full bg-gray-200 items-center justify-center mr-3">
       {accessory.category === 'Helmet' && <Image
          source={require('@/assets/images/helmet.png')}
          className="w-10 h-10"
          resizeMode="contain"
        />}
        {accessory.category === 'Jacket' && <Image
         source={require('@/assets/images/jacket.png')}
          className="w-10 h-10"
          resizeMode="contain"
        />}
        {accessory.category === 'Gloves' && <Image
          source={require('@/assets/images/gloves.png')}
          className="w-10 h-10"
          resizeMode="contain"
        />}
        {accessory.category === 'Cover' && <Image
          source={require('@/assets/images/parts.png')}
          className="w-10 h-10"
          resizeMode="contain"
        />}
        {accessory.category === 'Parts' && <Image
          source={require('@/assets/images/parts.png')}
          className="w-10 h-10"
          resizeMode="contain"
        />}
      </View>
      <View className="flex-1">
        <Text className="text-base font-semibold text-gray-900">{accessory.name}</Text>
        <View className="flex-row items-center mt-1">
          <Text className="text-xs text-gray-500">{accessory.brand}</Text>
          <View className="w-1 h-1 rounded-full bg-gray-400 mx-2" />
          <Text className="text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">
            {accessory.category}
          </Text>
        </View>
      </View>
      <View className="bg-green-50 rounded-full px-3 py-1 border border-green-100">
        <Text className="text-sm font-bold text-green-700">{accessory.quantity}</Text>
      </View>
    </View>
  );

  const renderStaffItem = (staff: WarehouseStaff) => (
    <View key={staff.id} className="flex-row items-center py-3 border-b border-gray-100">
      <View className="w-12 h-12 rounded-full bg-gray-200 items-center justify-center mr-3">
        <Image
          source={require('@/assets/images/person.png')}
          className="w-10 h-10"
          resizeMode="contain"
        />
      </View>
      <View className="flex-1">
        <Text className="text-base font-semibold text-gray-900">{staff.name}</Text>
        <Text className="text-xs text-gray-500 mt-0.5">{staff.role}</Text>
        {staff.phone && (
          <Text className="text-xs text-blue-600 mt-1">{staff.phone}</Text>
        )}
      </View>
    </View>
  );

  const renderCapacityItem = (capacity: CapacityDetail) => (
    <View key={capacity.category} className="mb-4 mt-4">
      <View className="flex-row items-center justify-between mb-2">
        <Text className="text-sm font-semibold text-gray-900">{capacity.category}</Text>
        <Text className="text-sm font-bold text-gray-700">
          {capacity.used} / {capacity.total}
        </Text>
      </View>
      <View className="h-3 bg-gray-100 rounded-full overflow-hidden">
        <View
          className={`h-full rounded-full ${
            capacity.percentage >= 80 ? 'bg-red-500' :
            capacity.percentage >= 60 ? 'bg-orange-500' :
            'bg-green-500'
          }`}
          style={{ width: `${capacity.percentage}%` }}
        />
      </View>
      <Text className="text-xs text-gray-500 mt-1">{capacity.percentage.toFixed(1)}% terisi</Text>
    </View>
  );

  const renderActivityItem = (activity: RecentActivity) => {
    const getActivityColor = (type: string) => {
      switch (type) {
        case 'masuk': return { bg: 'bg-green-100', text: 'text-green-700', border: 'border-green-100', icon: 'arrow-down' as const };
        case 'keluar': return { bg: 'bg-red-100', text: 'text-red-700', border: 'border-red-100', icon: 'arrow-up' as const };
        case 'transfer': return { bg: 'bg-blue-100', text: 'text-blue-700', border: 'border-blue-100', icon: 'swap-horizontal' as const };
        default: return { bg: 'bg-gray-50', text: 'text-gray-700', border: 'border-gray-100', icon: 'ellipse' as const };
      }
    };

    const colors = getActivityColor(activity.type);

    return (
      <View key={activity.id} className="flex-row items-start py-3 border-b border-gray-100">
        <View className={`w-10 h-10 rounded-full items-center justify-center mr-3 mt-0.5`}>
          {/* <Ionicons name={colors.icon} size={18} color={colors.text.replace('text-', '#')} /> */}
          {activity.type === 'masuk' && <Image
            source={require('@/assets/images/in.png')}
            className="w-10 h-10"
            resizeMode="contain"
          />}
          {activity.type === 'keluar' && <Image
            source={require('@/assets/images/out.png')}
            className="w-10 h-10"
            resizeMode="contain"
          />}
          {activity.type === 'transfer' && <Image
            source={require('@/assets/images/transfer.png')}
            className="w-10 h-10"
            resizeMode="contain"
          />}
        </View>
        <View className="flex-1">
          <Text className="text-sm font-semibold text-gray-900">{activity.description}</Text>
          <View className="flex-row items-center mt-1">
            <Text className="text-xs text-gray-500">{activity.date}</Text>
            <View className="w-1 h-1 rounded-full bg-gray-400 mx-2" />
            <Text className={`text-xs font-medium ${colors.text}`}>
              {activity.quantity} unit
            </Text>
          </View>
        </View>
      </View>
    );
  };

  const renderSection = (
    title: string,
    sectionKey: string,
    imageSource: any,
    count: number,
    renderContent: () => React.ReactNode
  ) => (
    <View className="bg-white rounded-2xl border border-gray-200 mb-4 overflow-hidden">
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={() => toggleSection(sectionKey)}
        className="flex-row items-center justify-between p-4 bg-gray-50"
      >
        <View className="flex-row items-center flex-1">
          <View className="w-10 h-10 rounded-full bg-blue-100 items-center justify-center mr-3">
            <Image 
              source={imageSource}
              className="w-10 h-10" 
              resizeMode="contain" 
            />
          </View>
          <View className="flex-1">
            <Text className="text-base font-bold text-gray-900">{title}</Text>
            <Text className="text-xs text-gray-500 mt-0.5">{count} item</Text>
          </View>
        </View>
        <Ionicons
          name={expandedSections[sectionKey] ? "chevron-up" : "chevron-down"}
          size={20}
          color="#6B7280"
        />
      </TouchableOpacity>

      {expandedSections[sectionKey] && (
        <View className="px-4 pb-2">
          {renderContent()}
        </View>
      )}
    </View>
  );

  if (isLoading || !warehouse) {
    return (
      <SafeAreaView className="flex-1 bg-white" edges={['top']}>
        <View className="flex-1 items-center justify-center">
          <Text className="text-sm text-gray-900 mb-2 font-bold">Memuat...</Text>
          <ActivityIndicator size="large" color="#1E57E2" />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-white" edges={['top']}>
      {/* Header */}
      <View className="bg-white border-b border-gray-200 px-5 py-4">
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center flex-1">
            <TouchableOpacity onPress={() => router.back()} className="mr-3">
                <Ionicons name="arrow-back" size={24} color="#1F2937" />
            </TouchableOpacity>
            <View className="flex-1">
                <Text className="text-xl font-bold text-gray-900">{warehouse.name}</Text>
                <View className="flex-row items-center mt-1">
                <Ionicons name="location" size={12} color="#EF4444" />
                <Text className="text-xs text-gray-500 ml-1" numberOfLines={1}>{warehouse.location}</Text>
                </View>
            </View>
          </View>
          {warehouse.coordinates && (
            <TouchableOpacity 
                onPress={() => {
                    const latLng = `${warehouse.coordinates!.latitude},${warehouse.coordinates!.longitude}`;
                    const label = warehouse.name;
                    const url = Platform.select({
                        ios: `https://www.google.com/maps/search/?api=1&query=${latLng}`,
                        android: `geo:0,0?q=${latLng}(${label})`,
                    });
                     if (url) Linking.openURL(url);
                }}
                className="bg-blue-50 p-2 rounded-full ml-2"
            >
                <Ionicons name="navigate" size={20} color="#2563EB" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ padding: 16 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Warehouse Photo and Description */}
        <View className="rounded-2xl mb-4 overflow-hidden">
          <View className="h-64 bg-gray-100 relative overflow-hidden">
          <View className="h-64 bg-gray-100 relative overflow-hidden">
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
                    scrollEnabled={true}
                    zoomEnabled={true}
                    pitchEnabled={false}
                    rotateEnabled={false}
                >
                    <Marker
                        coordinate={{
                            latitude: warehouse.coordinates.latitude,
                            longitude: warehouse.coordinates.longitude,
                        }}
                        title={warehouse.name}
                        description={warehouse.location}
                    />
                </MapView>
            ) : (
                <View className="flex-1 items-center justify-center">
                    <Ionicons name="map-outline" size={48} color="#9CA3AF" />
                    <Text className="text-gray-400 mt-2">Lokasi tidak tersedia</Text>
                </View>
            )}
            
             {/* Google Maps Style Badge */}
            <View className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-md shadow-sm flex-row items-center z-10">
                <Ionicons name="map" size={12} color="#4B5563" />
                <Text className="text-[10px] font-bold text-gray-700 ml-1">Interactive Map</Text>
            </View>
          </View>
          <View className="p-4">
            <Text className="text-sm text-gray-600 leading-5">{warehouse.description}</Text>
          </View>
        </View>

        {/* Quick Stats */}
        <View className="flex-row flex-wrap -mx-1 mb-4 mt-2">
          <View className="w-1/2 px-1 mb-2">
            <View className="bg-white rounded-xl p-3 border border-gray-200 flex-row items-center justify-between">
              <View>
                <Text className="text-sm font-semibold text-black mb-1">Kapasitas</Text>
                <Text className="text-xl font-bold text-green-600">{warehouse.totalCapacity}</Text>
              </View>
              <Image 
                source={require('@/assets/images/storage.png')}
                className="w-20 h-20" 
                resizeMode="contain" 
              />
            </View>
          </View>
         
          <View className="w-1/2 px-1 mb-2">
            <View className="bg-white rounded-xl p-3 border border-gray-200 flex-row items-center justify-between">
              <View>
                <Text className="text-sm font-semibold text-black mb-1">Stok Tersedia</Text>
                <Text className="text-xl font-bold text-green-600">{warehouse.availableStock}</Text>
              </View>
              <Image 
                source={require('@/assets/images/stok.png')}
                className="w-20 h-20" 
                resizeMode="contain" 
              />
            </View>
          </View>
          <View className="w-1/2 px-1">
            <View className="bg-white rounded-xl p-3 border border-gray-200 flex-row items-center justify-between">
              <View>
                <Text className="text-sm font-semibold text-black mb-1">Barang Dikirim</Text>
                <Text className="text-xl font-bold text-green-600">{warehouse.exportShipments}</Text>
              </View>
              <Image 
                source={require('@/assets/images/pickup.png')}
                className="w-20 h-20" 
                resizeMode="contain" 
              />  
            </View>
          </View>
          <View className="w-1/2 px-1">
            <View className="bg-white rounded-xl p-3 border border-gray-200 flex-row items-center justify-between">
              <View>
                <Text className="text-sm font-semibold text-black mb-1">Barang Diterima</Text>
                <Text className="text-xl font-bold text-green-600">{warehouse.receivedItems}</Text>
              </View>
              <Image 
                source={require('@/assets/images/delivery2.png')}
                className="w-20 h-20" 
                resizeMode="contain" 
              />
            </View>
          </View>
        </View>

        {/* Expandable Sections */}
        {renderSection(
          "Katalog Motor",
          "motors",
          require('@/assets/images/motor.png'),
          warehouse.motors.length,
          () => warehouse.motors.map(renderMotorItem)
        )}

        {renderSection(
          "Aksesoris",
          "accessories",
          require('@/assets/images/accessories.png'),
          warehouse.accessories.length,
          () => warehouse.accessories.map(renderAccessoryItem)
        )}

        {renderSection(
          "Pengelola Gudang",
          "staff",
          require('@/assets/images/employee.png'),
          warehouse.staff.length,
          () => warehouse.staff.map(renderStaffItem)
        )}

        {renderSection(
          "Detail Kapasitas",
          "capacity",
          require('@/assets/images/chart.png'),
          warehouse.capacityDetails.length,
          () => warehouse.capacityDetails.map(renderCapacityItem)
        )}

        {renderSection(
          "Aktivitas Terkini",
          "activities",
          require('@/assets/images/activity.png'),
          warehouse.recentActivities.length,
          () => warehouse.recentActivities.map(renderActivityItem)
        )}

        {/* Bottom Spacing */}
        <View className="h-8" />
      </View>
      </ScrollView>
    </SafeAreaView>
  );
}
