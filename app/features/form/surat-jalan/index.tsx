import { AlertModal } from "@/components/AlertModal";
import { SelectionModal } from "@/components/SelectionModal";
import { SuccessModal } from "@/components/SuccessModal";
import { useSubmitSuratJalan, useSuratJalanFormOptions } from "@/hooks/useSuratJalan";
import DateTimePicker from '@react-native-community/datetimepicker';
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

  // Fetch form options from API with fallback to default data
  const { data: formOptions, isLoading: isOptionsLoading } = useSuratJalanFormOptions();
  const submitMutation = useSubmitSuratJalan();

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

    if (!formData.receiverName.trim()) newErrors.receiverName = "Nama penerima diperlukan";
    if (!formData.driver.trim()) newErrors.driver = "Nama pengemudi diperlukan";
    if (!formData.vehicle.trim()) newErrors.vehicle = "Nomor kendaraan diperlukan";
    if (!formData.suratJalanNo.trim()) newErrors.suratJalanNo = "Nomor surat jalan diperlukan";
    if (!formData.date.trim()) newErrors.date = "Tanggal diperlukan";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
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

  // Helper to get options based on active picker
  const getModalOptions = () => {
    if (!formOptions) return [];

    switch (activePicker) {
      case "driver": return formOptions.driver.map((item: any) => item.name);
      case "vehicle": return formOptions.vehicle.map((item: any) => item.name);
      case "suratJalanNo": return formOptions.suratJalan.map((item: any) => item.name);
      default: return [];
    }
  };

  const getModalTitle = () => {
    switch (activePicker) {
      case "driver": return "Pilih Pengemudi";
      case "vehicle": return "Pilih Kendaraan";
      case "suratJalanNo": return "Pilih Nomor Surat Jalan";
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

  const navBack = () => {
    router.back();
  };


  // Helper to render selection input (looks like TextInput but opens modal)
  // const renderSelectionInput = (
  //   label: string,
  //   key: keyof typeof formData,
  //   placeholder: string = "Select option"
  // ) => {
  //   return (
  //     <View className="mb-4">
  //       <Text className="text-gray-700 text-sm font-medium mb-2">
  //         {label} <Text className="text-red-500">*</Text>
  //       </Text>
  //       <TouchableOpacity
  //         onPress={() => setActivePicker(key as string)}
  //         className={`flex-row justify-between items-center border ${
  //           errors[key] ? "border-red-500" : "border-gray-300"
  //         } rounded-xl px-4 py-3 bg-white`}
  //       >
  //         <Text className={`${formData[key] ? "text-gray-900" : "text-gray-400"}`}>
  //           {formData[key] || placeholder}
  //         </Text>
  //         <Ionicons name="chevron-down" size={20} color="#9CA3AF" />
  //       </TouchableOpacity>
  //       {errors[key] && (
  //         <Text className="text-red-500 text-xs mt-1">{errors[key]}</Text>
  //       )}
  //     </View>
  //   );
  // };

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
                {/* <TouchableOpacity
                    onPress={() => router.back()}
                    className="absolute left-0 z-10 w-10 h-10 items-center justify-center"
                >
                    <Ionicons name="arrow-back" size={24} color="white" />
                </TouchableOpacity> */}
                <Text className="text-white text-xl font-bold text-center">
                    Form Surat Jalan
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
          contentContainerStyle={{ paddingBottom: 300 }}
          keyboardShouldPersistTaps="handled"
        >
          {/* Document Info */}
          <View className="bg-white rounded-xl">
             <Text className="text-lg font-bold text-gray-900 mb-4">
              Informasi Dokumen
            </Text>
            {renderInput("Nomor Surat Jalan", "suratJalanNo", "Masukan nomor surat jalan")}
            
            <TouchableOpacity onPress={() => setShowDatePicker(true)}>
             <View pointerEvents="none">
               {renderInput("Tanggal", "date", "", { editable: true })}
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
          <View className="bg-white rounded-xl pt-0">
            <Text className="text-lg font-bold text-gray-900 mb-4">
              Logistik
            </Text>
            {renderInput("Pengemudi", "driver", "Masukan nama pengemudi")}
            {renderInput("Nomor Kendaraan", "vehicle", "Masukan nomor kendaraan")}
          </View>

           {/* Delivery Info */}
           <View className="bg-white rounded-xl pt-0 mb-4">
            <Text className="text-lg font-bold text-gray-900 mb-4">
              Detail Pengiriman
            </Text>
            {renderInput("Nama Penerima", "receiverName", "Masukan nama penerima")}
            {renderInput("Catatan", "notes", "Masukan catatan", {
              multiline: true,
              required: false, 
            })}
          </View>

          <View className="flex-row gap-4 mt-auto mb-20">
              <TouchableOpacity 
                  onPress={navBack}
                  className="flex-1 bg-[#DC2626] h-[40px] rounded-lg items-center justify-center"
              >
                  <Text className="text-white text-sm font-bold">Keluar</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                  onPress={handleSubmit}
                  disabled={submitMutation.isPending}
                  className="flex-1"
              >
                <LinearGradient
                  colors={['#1E57E2', '#18367F']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 0, y: 1 }}
                  style={{ borderRadius: 8 }}
                  className="h-[40px] items-center justify-center"
                >
                  <Text className="text-white text-sm font-bold">Kirim Surat Jalan</Text>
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
