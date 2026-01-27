import { Ionicons } from "@expo/vector-icons";
import React from "react";
import {
    Modal,
    ScrollView,
    Text,
    TouchableOpacity,
    TouchableWithoutFeedback,
    View,
} from "react-native";

type SelectionModalProps = {
  visible: boolean;
  onClose: () => void;
  title: string;
  options: string[];
  onSelect: (value: string) => void;
  selectedValue?: string;
};

export const SelectionModal = ({
  visible,
  onClose,
  title,
  options,
  onSelect,
  selectedValue,
}: SelectionModalProps) => {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View className="flex-1 bg-black/50 justify-end">
          <TouchableWithoutFeedback>
            <View className="bg-white rounded-t-3xl h-[50%] w-full overflow-hidden">
              {/* Handle Bar */}
              <View className="items-center pt-3 pb-2">
                <View className="w-12 h-1.5 bg-gray-300 rounded-full" />
              </View>

              {/* Header */}
              <View className="flex-row items-center justify-between px-6 py-4 border-b border-gray-100">
                <Text className="text-xl font-bold text-gray-900">{title}</Text>
                <TouchableOpacity onPress={onClose}>
                  <Ionicons name="close-circle" size={24} color="#9CA3AF" />
                </TouchableOpacity>
              </View>

              {/* Options List */}
              <ScrollView className="flex-1 px-6">
                {options.map((option, index) => {
                    const isSelected = option === selectedValue;
                    return (
                        <TouchableOpacity
                        key={index}
                        onPress={() => {
                            onSelect(option);
                            onClose();
                        }}
                        className={`flex-row items-center justify-between py-4 border-b border-gray-100 ${
                            index === options.length - 1 ? "border-b-0" : ""
                        }`}
                        >
                        <Text className={`text-base font-medium ${isSelected ? "text-blue-600" : "text-gray-700"}`}>
                            {option}
                        </Text>
                        {isSelected && (
                            <Ionicons name="checkmark-circle" size={24} color="#3B82F6" />
                        )}
                        </TouchableOpacity>
                    );
                })}
                <View className="h-10" />
              </ScrollView>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};
