import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Modal, Text, TouchableOpacity, View } from 'react-native';

interface ConfirmModalProps {
  visible: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title?: string;
  message?: string;
  confirmText?: string;
  cancelText?: string;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  visible,
  onClose,
  onConfirm,
  title = "Konfirmasi?",
  message = "Apakah Anda yakin?",
  confirmText = "Ya",
  cancelText = "Tidak",
}) => {
  return (
    <Modal
      animationType="fade"
      transparent={true}
      visible={visible}
      onRequestClose={onClose}
    >
      <View className="flex-1 bg-black/50 justify-center items-center px-6">
        <View className="bg-white w-full rounded-3xl p-6 shadow-xl">
          {/* Close Button */}
          <TouchableOpacity 
            onPress={onClose}
            className="absolute top-4 right-4 z-10"
          >
            <Ionicons name="close-circle" size={24} color="#6B7280" />
          </TouchableOpacity>

          {/* Title */}
          <Text className="text-lg font-bold text-gray-900 mb-3">
            {title}
          </Text>
          
          {/* Message */}
          <Text className="text-gray-700 text-sm mb-6 leading-5">
            {message}
          </Text>

          {/* Buttons */}
          <View className="flex-row gap-3">
            <TouchableOpacity
              className="flex-1 py-3 rounded-xl items-center bg-gray-200"
              onPress={onClose}
            >
              <Text className="text-gray-900 font-semibold text-sm">
                {cancelText}
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              className="flex-1 py-3 rounded-xl items-center bg-[#10B981]"
              onPress={onConfirm}
            >
              <Text className="text-white font-semibold text-sm">
                {confirmText}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};
