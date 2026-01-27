import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import { Dimensions, Modal, Pressable, Text, TouchableOpacity, View } from 'react-native';

interface QuickActionModalProps {
  visible: boolean;
  onClose: () => void;
}

const { width } = Dimensions.get('window');

export default function QuickActionModal({ visible, onClose }: QuickActionModalProps) {
  const handleNavigation = (route: any) => {
    console.log(route,"routeee");
    onClose();
    router.push(route);
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable className="flex-1 bg-black/30 justify-end pb-[120px] items-center" onPress={onClose}>
        {/* Blur effect for background */}
         {/* <BlurView intensity={20} style={StyleSheet.absoluteFill} /> */}
         <View className="absolute inset-0 bg-black/20" />

        <View className="items-center" style={{ width: width - 40 }}>
          <View className="bg-white rounded-3xl p-6 w-full shadow-lg elevation-5">
            <Text className="text-lg font-bold text-gray-900 mb-5 text-center">Quick Actions</Text>
            
            <View className="flex-row justify-around">
              <TouchableOpacity
                className="items-center w-[45%]"
                onPress={() => handleNavigation("/(home)/motorcycles")}
              >
                <View className="w-16 h-16 rounded-full items-center justify-center mb-3 bg-sky-100">
                  <Ionicons name="bicycle" size={28} color="#0284C7" />
                </View>
                <Text className="text-sm font-medium text-gray-700 text-center">Manage Inventory</Text>
              </TouchableOpacity>

              <TouchableOpacity
                className="items-center w-[45%]"
                onPress={() => handleNavigation("/(home)/gallery")}
              >
                <View className="w-16 h-16 rounded-full items-center justify-center mb-3 bg-indigo-100">
                  <Ionicons name="images-outline" size={28} color="#4F46E5" />
                </View>
                <Text className="text-sm font-medium text-gray-700 text-center">Catalog Motorcycle</Text>
              </TouchableOpacity>
            </View>
          </View>
          
          {/* Close Button at bottom */}
          <TouchableOpacity onPress={onClose} className="mt-4 w-12 h-12 rounded-full bg-white items-center justify-center shadow-sm elevation-3">
            <Ionicons name="close" size={24} color="#6B7280" />
          </TouchableOpacity>
        </View>
      </Pressable>
    </Modal>
  );
}
