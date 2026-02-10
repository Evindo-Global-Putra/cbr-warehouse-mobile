import { MaterialIcons } from "@expo/vector-icons";
import {
  Modal,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

type PermissionType = "notification" | "location" | "camera";

interface PermissionModalProps {
  visible: boolean;
  type: PermissionType;
  onEnable: () => void;
  onMaybeLater: () => void;
}

const permissionConfig = {
  notification: {
    title: "Aktifkan Notifikasi?",
    description: "Izinkan notifikasi untuk mendapatkan informasi penting dan update terbaru.",
    icon: "notifications-active" as keyof typeof MaterialIcons.glyphMap,
    illustration: require("@/assets/images/icon.png"), // You can replace with custom illustration
  },
  location: {
    title: "Izinkan Akses Lokasi?",
    description: "Izinkan akses lokasi untuk memverifikasi lokasi Anda.",
    icon: "location-on" as keyof typeof MaterialIcons.glyphMap,
    illustration: require("@/assets/images/icon.png"), // You can replace with custom illustration
  },
  camera: {
    title: "Izinkan Akses Kamera?",
    description: "Izinkan akses kamera untuk memindai barcode dan foto barang.",
    icon: "camera-outline" as keyof typeof MaterialIcons.glyphMap,
    illustration: require("@/assets/images/icon.png"), // You can replace with custom illustration
  },
};

export function PermissionModal({
  visible,
  type,
  onEnable,
  onMaybeLater,
}: PermissionModalProps) {
  const config = permissionConfig[type];

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onMaybeLater}
    >
      <View className="flex-1 bg-black/50 justify-center items-center px-6">
        <View className="bg-white rounded-3xl w-full max-w-sm overflow-hidden">
          {/* Close Button */}
          <TouchableOpacity
            onPress={onMaybeLater}
            className="absolute top-4 right-4 z-10 bg-gray-100 rounded-full p-2"
            activeOpacity={0.7}
          >
            <MaterialIcons name="close" size={20} color="#374151" />
          </TouchableOpacity>

          {/* Content */}
          <View className="p-6 pt-12">
            {/* Icon/Illustration */}
            <View className="items-center mb-6">
              <View className="w-48 h-48 rounded-3xl items-center justify-center mb-4">
                <MaterialIcons name={config.icon} size={150} color="#6AB7FF" />
              </View>
            </View>

            {/* Title */}
            <Text className="text-2xl font-bold text-gray-900 text-center mb-3">
              {config.title}
            </Text>

            {/* Description */}
            <Text className="text-gray-600 text-center text-sm leading-6 mb-2">
              {config.description}
            </Text>

            {/* Settings Note */}
            {/* <Text className="text-gray-400 text-center text-xs mb-6">
              You can change your language anytime in settings
            </Text> */}

            {/* Enable Button */}
            {/* <LinearGradient
              colors={["#6AB7FF", "#B084FF"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={{ borderRadius: 9999 }}
              className="overflow-hidden mb-3"
            > */}
              <TouchableOpacity
                onPress={onEnable}
                className="py-4 bg-blue-500 rounded-3xl"
                activeOpacity={0.8}
              >
                <Text className="text-white text-center font-semibold text-base">
                  {/* Allow {type === "notification" ? "Notifications" : type === "location" ? "Location" : "access"} */}
                    Izinkan
                </Text>
              </TouchableOpacity>
            {/* </LinearGradient> */}

            {/* Maybe Later Button */}
            <TouchableOpacity
              onPress={onMaybeLater}
              className="py-4"
              activeOpacity={0.7}
            >
              <Text className="text-gray-900 text-center font-semibold text-base">
                Nanti saja
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}
