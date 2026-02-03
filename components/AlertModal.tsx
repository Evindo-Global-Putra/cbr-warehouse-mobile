import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Modal, Text, TouchableOpacity, View } from "react-native";

interface AlertModalProps {
  visible: boolean;
  title: string;
  message: string;
  onClose: () => void;
  type?: "success" | "error" | "warning" | "info";
  buttonText?: string;
}

export function AlertModal({
  visible,
  title,
  message,
  onClose,
  type = "info",
  buttonText = "Mengerti",
}: AlertModalProps) {
  const getStyles = () => {
    switch (type) {
      case "success":
        return { 
          icon: "checkmark-circle", 
          iconColor: "#16A34A", 
          bgColor: "bg-green-100",
          buttonBg: "bg-green-600"
        };
      case "error":
        return { 
          icon: "alert-circle", 
          iconColor: "#DC2626", 
          bgColor: "bg-red-100",
          buttonBg: "bg-red-600"
        };
      case "warning":
        return { 
          icon: "warning", 
          iconColor: "#D97706", 
          bgColor: "bg-orange-100",
          buttonBg: "bg-orange-600"
        };
      default:
        return { 
          icon: "information-circle", 
          iconColor: "#2563EB", 
          bgColor: "bg-blue-100",
          buttonBg: "bg-blue-600"
        };
    }
  };

  const styles = getStyles();

  return (
    <Modal
      animationType="fade"
      transparent={true}
      visible={visible}
      onRequestClose={onClose}
    >
      <View className="flex-1 bg-black/50 justify-center items-center px-6">
        <View className={`${styles.bgColor} w-full h-auto rounded-3xl p-6 shadow-xl relative`}>
          {/* Close Button */}
          <TouchableOpacity 
            onPress={onClose}
            className="absolute top-4 right-4 z-10"
          >
            <Ionicons name="close-circle" size={24} color="#6B7280" />
          </TouchableOpacity>

          {/* Icon and Title Row */}
          <View className="flex-row items-center mb-3">
            <Ionicons name={styles.icon as any} size={24} color={styles.iconColor} />
            <Text className="text-lg font-bold text-gray-900 ml-2">
              {title}
            </Text>
          </View>
          
          {/* Message */}
          <Text className="text-gray-700 text-sm mb-4 leading-5">
            {message}
          </Text>

          {/* CTA Button */}
          <TouchableOpacity
            className={`w-full py-3 rounded-xl items-center ${styles.buttonBg}`}
            onPress={onClose}
          >
            <Text className="text-white font-semibold text-sm">
              {buttonText}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}
