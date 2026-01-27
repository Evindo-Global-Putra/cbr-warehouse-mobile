import { AlertModal } from "@/components/AlertModal";
import { SelectionModal } from "@/components/SelectionModal";
import { SuccessModal } from "@/components/SuccessModal";
import { Ionicons } from "@expo/vector-icons";
import DateTimePicker from '@react-native-community/datetimepicker';
import { router } from "expo-router";
import React, { useCallback, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function SuratJalanScreen() {
  const [formData, setFormData] = useState({
    suratJalanNo: "",
    date: new Date().toLocaleDateString(),
    receiverName: "",
    driver: "",
    vehicle: "",
    notes: "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  
  // Bottom Sheet Selection State
  const [activePicker, setActivePicker] = useState<string | null>(null);

  // Alert Modal State
  const [alertVisible, setAlertVisible] = useState(false);
  const [alertTitle, setAlertTitle] = useState("");
  const [alertMessage, setAlertMessage] = useState("");
  const [alertType, setAlertType] = useState<"success" | "error" | "warning" | "info">("info");

  const showAlert = (title: string, message: string, type: "success" | "error" | "warning" | "info" = "info") => {
    setAlertTitle(title);
    setAlertMessage(message);
    setAlertType(type);
    setAlertVisible(true);
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.receiverName.trim()) newErrors.receiverName = "Receiver name is required";
    if (!formData.driver.trim()) newErrors.driver = "Driver is required";
    if (!formData.vehicle.trim()) newErrors.vehicle = "Vehicle is required";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      showAlert(
        "Validation Error",
        "Please fill in all required fields correctly",
        "error"
      );
      return;
    }

    // Mock API Call
    console.log("Submitting Surat Jalan:", formData);
    
    // Simulate delay
    setTimeout(() => {
        setShowSuccessModal(true);
    }, 1000);
  };

  const handleSuccessClose = () => {
    setShowSuccessModal(false);
    router.back();
  };

  // Memoize renderInput to prevent recreation on every render
  const renderInput = useCallback((
    label: string,
    key: keyof typeof formData,
    placeholder: string,
    options?: {
      keyboardType?: "default" | "numeric";
      multiline?: boolean;
      required?: boolean;
      editable?: boolean;
    }
  ) => {
    const isRequired = options?.required !== false;
    const isEditable = options?.editable !== false;
    
    return (
      <View className="mb-4">
        <Text className="text-gray-700 text-sm font-medium mb-2">
          {label} {isRequired && <Text className="text-red-500">*</Text>}
        </Text>
        <TextInput
          className={`border ${errors[key] ? "border-red-500" : "border-gray-300"} rounded-xl px-4 py-3 text-gray-900 ${options?.multiline ? "h-24" : ""} ${!isEditable ? "bg-gray-100 text-gray-500" : "bg-white"}`}
          placeholder={placeholder}
          placeholderTextColor="#9CA3AF"
          value={formData[key]}
          onChangeText={(text) => {
            setFormData({ ...formData, [key]: text });
            if (errors[key]) {
              setErrors({ ...errors, [key]: "" });
            }
          }}
          keyboardType={options?.keyboardType || "default"}
          multiline={options?.multiline}
          textAlignVertical={options?.multiline ? "top" : "center"}
          editable={isEditable}
        />
        {errors[key] && (
          <Text className="text-red-500 text-xs mt-1">{errors[key]}</Text>
        )}
      </View>
    );
  }, [formData, errors]);

  // Constants for dropdowns
  const DRIVERS = ["Budi Santoso", "Ahmad Hidayat", "Joko Widodo", "Rudi Hartono"];
  const VEHICLES = ["B 1234 XYZ", "D 5678 ABC", "L 9012 DEF", "F 3456 GHI"];
  const SURAT_JALAN_OPTIONS = ["SJ-100001", "SJ-100002", "SJ-100003", "SJ-100004", "SJ-100005"];

  // Helper to get options based on active picker
  const getModalOptions = () => {
    switch (activePicker) {
      case "driver": return DRIVERS;
      case "vehicle": return VEHICLES;
      case "suratJalanNo": return SURAT_JALAN_OPTIONS;
      default: return [];
    }
  };

  const getModalTitle = () => {
    switch (activePicker) {
      case "driver": return "Select Driver";
      case "vehicle": return "Select Vehicle";
      case "suratJalanNo": return "Select Surat Jalan No";
      default: return "";
    }
  };

  const handleDateChange = (event: any, selectedDate?: Date) => {
    setShowDatePicker(false);
    if (selectedDate) {
      setFormData({ ...formData, date: selectedDate.toLocaleDateString() });
    }
  };

  const handleSelection = (value: string) => {
    if (activePicker) {
      setFormData({ ...formData, [activePicker]: value });
      if (errors[activePicker]) {
        setErrors({ ...errors, [activePicker]: "" });
      }
    }
  };

  // Helper to render selection input (looks like TextInput but opens modal)
  const renderSelectionInput = (
    label: string,
    key: keyof typeof formData,
    placeholder: string = "Select option"
  ) => {
    return (
      <View className="mb-4">
        <Text className="text-gray-700 text-sm font-medium mb-2">
          {label} <Text className="text-red-500">*</Text>
        </Text>
        <TouchableOpacity
          onPress={() => setActivePicker(key as string)}
          className={`flex-row justify-between items-center border ${
            errors[key] ? "border-red-500" : "border-gray-300"
          } rounded-xl px-4 py-3 bg-white`}
        >
          <Text className={`${formData[key] ? "text-gray-900" : "text-gray-400"}`}>
            {formData[key] || placeholder}
          </Text>
          <Ionicons name="chevron-down" size={20} color="#9CA3AF" />
        </TouchableOpacity>
        {errors[key] && (
          <Text className="text-red-500 text-xs mt-1">{errors[key]}</Text>
        )}
      </View>
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50" edges={["top"]}>
      <SuccessModal
        visible={showSuccessModal}
        message="Surat Jalan created successfully!"
        onClose={handleSuccessClose}
      />
      <AlertModal
        visible={alertVisible}
        title={alertTitle}
        message={alertMessage}
        type={alertType}
        onClose={() => setAlertVisible(false)}
      />
      
      {/* Header */}
      <View className="bg-white px-5 py-4 shadow-sm">
        <View className="flex-row items-center">
          <TouchableOpacity
            onPress={() => router.back()}
            className="mr-3 w-10 h-10 items-center justify-center"
          >
            <Ionicons name="arrow-back" size={24} color="#1F2937" />
          </TouchableOpacity>
          <Text className="text-2xl font-bold text-gray-900">
            Form Surat Jalan
          </Text>
        </View>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
        keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
      >
        <ScrollView
          className="flex-1 px-5 py-6"
          contentContainerStyle={{ paddingBottom: 100 }}
          keyboardShouldPersistTaps="handled"
        >
          {/* Document Info */}
          <View className="bg-white rounded-xl p-4 mb-4 shadow-sm">
             <Text className="text-lg font-bold text-gray-900 mb-4">
              Document Info
            </Text>
            {renderSelectionInput("Surat Jalan No", "suratJalanNo", "Select Surat Jalan No")}
            
            <TouchableOpacity onPress={() => setShowDatePicker(true)}>
             <View pointerEvents="none">
               {renderInput("Date", "date", "", { editable: false })}
             </View>
            </TouchableOpacity>

            {showDatePicker && (
              <DateTimePicker
                value={new Date()}
                mode="date"
                display="default"
                onChange={handleDateChange}
              />
            )}
          </View>

          {/* Logistics Info */}
          <View className="bg-white rounded-xl p-4 mb-4 shadow-sm">
            <Text className="text-lg font-bold text-gray-900 mb-4">
              Logistics
            </Text>
            {renderSelectionInput("Driver", "driver", "Select Driver")}
            {renderSelectionInput("Vehicle Number", "vehicle", "Select Vehicle")}
          </View>

           {/* Delivery Info */}
           <View className="bg-white rounded-xl p-4 mb-4 shadow-sm">
            <Text className="text-lg font-bold text-gray-900 mb-4">
              Delivery Details
            </Text>
            {renderInput("Receiver Name", "receiverName", "e.g., PT. Mitra Abadi")}
            {renderInput("Notes", "notes", "Additional delivery instructions...", {
              multiline: true,
              required: false, 
            })}
          </View>

          {/* Submit Button */}
          <TouchableOpacity
            onPress={handleSubmit}
            className="rounded-xl py-4 items-center bg-blue-600 mb-6"
          >
             <Text className="text-white text-lg font-semibold">
                Submit Surat Jalan
              </Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Selection Bottom Sheet */}
      <SelectionModal
        visible={!!activePicker}
        title={getModalTitle()}
        options={getModalOptions()}
        onClose={() => setActivePicker(null)}
        onSelect={handleSelection}
        selectedValue={activePicker ? formData[activePicker as keyof typeof formData] as string : undefined}
      />
    </SafeAreaView>
  );
}
