import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Modal, Text, TouchableOpacity, View } from "react-native";

interface LogoutModalProps {
  visible: boolean;
  onClose: () => void;
  onLogout: () => void;
  isLoading?: boolean;
}

export function LogoutModal({
  visible,
  onClose,
  onLogout,
  isLoading,
}: LogoutModalProps) {
  return (
    <Modal
      animationType="fade"
      transparent={true}
      visible={visible}
      onRequestClose={onClose}
    >
      <View className="flex-1 bg-black/50 justify-center items-center px-6">
        <View className="bg-white w-full rounded-3xl p-6 items-center shadow-xl">
          <View className="w-16 h-16 bg-red-100 rounded-full items-center justify-center mb-4">
            <Ionicons name="log-out-outline" size={32} color="#EF4444" />
          </View>

          <Text className="text-xl font-bold text-gray-900 mb-2">
            Keluar Akun?
          </Text>
          <Text className="text-gray-500 text-center mb-8">
            Apakah Anda yakin ingin keluar? Anda perlu login kembali untuk
            mengakses akun Anda.
          </Text>

          <View className="flex-row w-full space-x-3 gap-3">
            <TouchableOpacity
              className="flex-1 py-4 rounded-2xl bg-gray-100 items-center"
              onPress={onClose}
              disabled={isLoading}
            >
              <Text className="text-gray-900 font-semibold text-base">
                Batal
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              className="flex-1 py-4 rounded-2xl bg-red-500 items-center"
              onPress={onLogout}
              disabled={isLoading}
            >
              <Text className="text-white font-semibold text-base">
                {isLoading ? "Keluar..." : "Ya, Keluar"}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}
