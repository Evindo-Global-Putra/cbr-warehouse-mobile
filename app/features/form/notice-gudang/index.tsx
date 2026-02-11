import { AlertModal } from "@/components/AlertModal";
import { SelectionModal } from "@/components/SelectionModal";
import { SuccessModal } from "@/components/SuccessModal";
import { useNoticeGudangFormOptions, useSubmitNoticeGudang } from "@/hooks/useNoticeGudang";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from 'expo-linear-gradient';
import { router } from "expo-router";
import { StatusBar } from 'expo-status-bar';
import React, { useCallback, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function NoticeGudangScreen() {
  const [formData, setFormData] = useState({
    noSuratJalan: "",
    permasalahan: "",
    notes: "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  
  // Bottom Sheet Selection State
  const [activePicker, setActivePicker] = useState<string | null>(null);

  // Fetch form options from API with fallback to default data
  const { data: formOptions, isLoading: isOptionsLoading } = useNoticeGudangFormOptions();
  const submitMutation = useSubmitNoticeGudang();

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

    if (!formData.noSuratJalan.trim()) newErrors.noSuratJalan = "Nomor surat jalan diperlukan";
    if (!formData.permasalahan.trim()) newErrors.permasalahan = "Masalah diperlukan";
    if (formData.permasalahan === "Lainnya" && !formData.notes.trim()) newErrors.notes = "Catatan diperlukan";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

    const getModalOptions = () => {
    if (!formOptions) return [];
    
    switch (activePicker) {
      case "noSuratJalan": return formOptions.suratJalan.map((item: { name: string }) => item.name);
      case "permasalahan": return formOptions.permasalahan.map((item: { name: string }) => item.name);
      default: return [];
    }
  };

  const getModalTitle = () => {
    switch (activePicker) {
      case "noSuratJalan": return "Pilih Surat Jalan";
      case "permasalahan": return "Pilih Permasalahan";
      default: return "";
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

  const handleSubmit = async () => {
    if (!validateForm()) {
      showAlert(
        "Kesalahan",
        "Mohon lengkapi semua kolom yang wajib diisi",
        "warning"
      );
      return;
    }

    submitMutation.mutate(formData, {
        onSuccess: () => {
            setShowSuccessModal(true);
        },
        onError: (error) => {
            showAlert("Error", "Gagal mengirim surat jalan. Silakan coba lagi.", "error");
            console.error("Submit error:", error);
        }
    });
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

  const navBack = () => {
    router.back();
  };

  // Helper to render selection input (looks like TextInput but opens modal)
  const renderSelectionInput = (
    label: string,
    key: keyof typeof formData,
    placeholder: string = "Pilih masalah yang terjadi"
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
    <View className="flex-1 bg-white">
      <StatusBar style="light" />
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
      <LinearGradient
        colors={['#1E57E2', '#18367F']}
        className="pb-5 rounded-b-[20px]"
      >
        <SafeAreaView edges={['top']} className="px-4 pt-5">
            <View className="flex-row items-center justify-center relative min-h-[44px]">
                <Text className="text-white text-xl font-bold text-center">
                    Form Notifikasi
                </Text>
            </View>
        </SafeAreaView>
      </LinearGradient>

      {isOptionsLoading ? (
         <View className="flex-1 items-center justify-center bg-gray-50">
            <Text className="text-sm text-gray-900 mb-2 font-bold">Loading Data...</Text>
            <ActivityIndicator size="large" color="#1E57E2" />
        </View>
      ) : (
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
          <View className="bg-white rounded-xl">
            {renderInput("Nomor Surat Jalan", "noSuratJalan", "Masukan nomor surat jalan")}
              {/* {renderInput("Permasalahan", "permasalahan", "Masukan permasalahan")} */}
            {renderSelectionInput("Permasalahan", "permasalahan")}
            {formData.permasalahan === "Lainnya" &&
                renderInput("Catatan", "notes", "Masukan catatan", { multiline: true })
            }
          </View>

          <View className="flex-row gap-4 mt-auto">
            <TouchableOpacity 
                onPress={navBack}
                className="flex-1 bg-[#DC2626] py-3 rounded-lg items-center justify-center"
            >
                <Text className="text-white text-sm font-bold">Keluar</Text>
            </TouchableOpacity>
            <TouchableOpacity 
                onPress={handleSubmit}
                className="flex-1"
            >
              <LinearGradient
                colors={['#1E57E2', '#18367F']}
                start={{ x: 0, y: 0 }}
                end={{ x: 0, y: 1 }}
                style={{ borderRadius: 8 }}
                  className="py-3 items-center justify-center"
              >
                <Text className="text-white text-sm font-bold">Selanjutnya</Text>
              </LinearGradient>
            </TouchableOpacity>
            </View>
        </ScrollView>
      </KeyboardAvoidingView>
      )}

      {/* Selection Bottom Sheet */}
      <SelectionModal
        visible={!!activePicker}
        title={getModalTitle()}
        options={getModalOptions()}
        onClose={() => setActivePicker(null)}
        onSelect={handleSelection}
        selectedValue={activePicker ? formData[activePicker as keyof typeof formData] as string : undefined}
      />
    </View>
  );
}
