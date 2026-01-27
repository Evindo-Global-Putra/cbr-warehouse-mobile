import { MaterialIcons } from "@expo/vector-icons";
import React from "react";
import { Modal, Text, TouchableOpacity, View } from "react-native";

interface SuccessModalProps {
  visible: boolean;
  message: string;
  onClose: () => void;
  buttonText?: string;
}

export function SuccessModal({
  visible,
  message,
  onClose,
  buttonText = "Continue",
}: SuccessModalProps) {
  return (
    <Modal
      animationType="fade"
      transparent={true}
      visible={visible}
      onRequestClose={onClose}
    >
      <View className="flex-1 bg-black/50 justify-center items-center px-6">
        <View className="bg-white w-full rounded-3xl p-6 items-center shadow-xl">
          <View className="w-20 h-20 rounded-full items-center justify-center mb-4">
            <MaterialIcons name="check-circle" size={64} color="#1B573D" />
          </View>
          
          <Text className="text-2xl font-bold text-gray-900 mb-2 text-center">
            Success!
          </Text>
          
          <Text className="text-gray-600 text-center mb-6 text-base">
            {message}
          </Text>

          <TouchableOpacity
            className="w-full py-4 rounded-2xl bg-blue-600 items-center"
            onPress={onClose}
          >
            <Text className="text-white font-semibold text-base">
              {buttonText}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}
