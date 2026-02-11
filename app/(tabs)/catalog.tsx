
import { useCatalog } from "@/hooks/useCatalog";
import { Product } from "@/lib/types/catalog";
import { useLocationStore } from "@/store/locationStore";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React from "react";
import {
  ActivityIndicator,
  FlatList,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// Categories can still be static or fetched from API if available
const CATEGORIES = ["All", "Yamaha", "Honda", "Suzuki", "Vespa", "Kawasaki"];

export default function CatalogScreen() {
  const { userLocation } = useLocationStore();
  const { 
    data, 
    isLoading, 
    refetch,
    search, 
    setSearch, 
    category: selectedCategory, 
    setCategory,
    page,
    setPage
  } = useCatalog();

  const products = data?.data || [];
  const meta = data?.meta;

  const renderProductItem = ({ item }: { item: Product }) => (
    <View className="flex-1 m-2 bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
      <View className="h-32 bg-gray-100 items-center justify-center relative">
         {/* Placeholder Image */}
         <Ionicons name="image-outline" size={40} color="#9CA3AF" />
         {/* If you have real images: <Image source={{ uri: item.image }} className="w-full h-full" resizeMode="cover" /> */}
      </View>
      
      <View className="p-3">
        <Text className="text-gray-900 font-bold text-lg" numberOfLines={1}>{item.name}</Text>
        <Text className="text-gray-500 text-xs mb-2">{item.year}</Text>
        
        <View className="flex-row justify-between items-center">
             <Text className="text-gray-400 text-xs">Stock</Text>
             <View className="min-w-[32px] h-8 rounded-full border border-gray-300 items-center justify-center px-2">
                 <Text className="text-xs font-bold text-gray-900">{item.stock}</Text>
             </View>
        </View>
      </View>
    </View>
  );



  return (
    <SafeAreaView className="flex-1 bg-white" edges={['top']}>
      {/* Header */}
      <View className="flex-row items-center justify-between px-5 py-4">
        <View className="flex-row items-center">
            <TouchableOpacity onPress={() => router.back()} className="mr-3">
                 <Ionicons name="arrow-back" size={24} color="#1F2937" />
            </TouchableOpacity>
            <Text className="text-2xl font-bold text-gray-900">Daftar Stok</Text>
        </View>
        
        <View className="bg-white border border-gray-200 rounded-full px-3 py-1 shadow-sm flex-row items-center">
            <Ionicons name="location-sharp" size={12} color="#EF4444" style={{ marginRight: 4 }} />
            <Text className="text-gray-700 text-xs font-bold">{userLocation}</Text>
        </View>
      </View>

      {/* Search Bar */}
      <View className="px-5 mb-4">
        <View className="flex-row items-center bg-gray-50 border border-gray-200 rounded-full px-4 py-3">
          <Ionicons name="search" size={20} color="#9CA3AF" />
          <TextInput 
             className="flex-1 ml-2 text-gray-900"
             placeholder="Search motorbike..."
             value={search}
             onChangeText={setSearch}
          />
        </View>
      </View>

      {/* Categories */}
      <View className="mb-4">
        <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 20 }}
            className="flex-row gap-2"
        >
          {CATEGORIES.map((cat) => (
            <TouchableOpacity
              key={cat}
              onPress={() => setCategory(cat)}
              className={`px-5 py-2 mr-2 rounded-full border ${
                selectedCategory === cat
                  ? "bg-gray-900 border-gray-900"
                  : "bg-white border-gray-200"
              }`}
            >
              <Text
                className={`text-sm font-medium ${
                  selectedCategory === cat ? "text-white" : "text-gray-600"
                }`}
              >
                {cat}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Product Grid */}
      {isLoading ? (
          <View className="flex-1 items-center justify-center pt-10">
              <ActivityIndicator size="large" color="#1E57E2" />
          </View>
      ) : (
          <FlatList
            data={products}
            renderItem={renderProductItem}
            keyExtractor={(item: Product) => item.id}
            numColumns={2}
            contentContainerStyle={{ paddingHorizontal: 12, paddingBottom: 100 }}
            showsVerticalScrollIndicator={false}
            columnWrapperStyle={{ justifyContent: 'space-between' }}
            refreshing={isLoading}
            onRefresh={refetch}
            ListEmptyComponent={
                <View className="items-center justify-center py-20">
                    <Text className="text-gray-400">No products found</Text>
                </View>
            }
            ListFooterComponent={
                meta && meta.last_page > 1 ? (
                <View className="flex-row justify-center items-center py-6 gap-4">
                    <TouchableOpacity 
                        disabled={page <= 1}
                        onPress={() => setPage((p: number) => Math.max(1, p - 1))}
                        className={page <= 1 ? "opacity-30" : "opacity-100"}
                    >
                        <Ionicons name="chevron-back" size={20} color="#000" />
                    </TouchableOpacity>
                    <Text className="text-gray-900 font-bold">{page} .. {meta.last_page}</Text>
                    <TouchableOpacity 
                         disabled={page >= meta.last_page}
                         onPress={() => setPage((p: number) => p + 1)}
                         className={page >= meta.last_page ? "opacity-30" : "opacity-100"}
                    >
                        <Ionicons name="chevron-forward" size={20} color="#000" />
                    </TouchableOpacity>
                </View>
                ) : null
            }
          />
      )}
    </SafeAreaView>
  );
}
