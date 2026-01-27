import { AlertModal } from "@/components/AlertModal";
import { CameraModal } from "@/components/CameraModal";
import { SelectionModal } from "@/components/SelectionModal";
import { useEntryGudangFormOptions } from "@/hooks/useEntryGudang";
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useCameraPermission } from 'react-native-vision-camera';

type Step = 1 | 2 | 3 | 4 | 5 | 6;

interface FormData {
  suratJalan: string;
  noKendaraan: string;
  frontPhoto: string | null;
  tipeMotor: string;
  warna: string;
  framePhoto: string | null;
  noRangka: string;
  enginePhoto: string | null;
  noMesin: string;
  barcodePhoto: string | null; // Placeholder for step 6
  printer: string;
}

export default function EntryGudangScreen() {
  const [step, setStep] = useState<Step>(1);
  const [activePicker, setActivePicker] = useState<keyof FormData | null>(null);
  
  // Fetch form options from API with fallback to default data
  const { data: formOptions, isLoading } = useEntryGudangFormOptions();
  
  // Camera State
  const [cameraVisible, setCameraVisible] = useState(false);
  const [activePhotoField, setActivePhotoField] = useState<keyof FormData | null>(null);
  const { hasPermission, requestPermission } = useCameraPermission();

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

  const [formData, setFormData] = useState<FormData>({
    suratJalan: "",
    noKendaraan: "",
    frontPhoto: null,
    tipeMotor: "",
    warna: "",
    framePhoto: null,
    noRangka: "",
    enginePhoto: null,
    noMesin: "",
    barcodePhoto: null,
    printer: "",
  });

  // Form options are loaded but fields remain empty until user selects

  const getModalOptions = () => {
    if (!formOptions) return [];
    
    switch (activePicker) {
      case "suratJalan": return formOptions.suratJalan.map(item => item.code);
      case "tipeMotor": return formOptions.tipeMotor.map(item => item.name);
      case "warna": return formOptions.warna.map(item => item.name);
      case "printer": return formOptions.printer.map(item => item.name);
      default: return [];
    }
  };

  const getModalTitle = () => {
    switch (activePicker) {
      case "suratJalan": return "Pilih Surat Jalan";
      case "tipeMotor": return "Pilih Tipe Motor";
      case "warna": return "Pilih Warna";
      case "printer": return "Pilih Printer";
      default: return "";
    }
  };

  const handleSelection = (value: string) => {
    if (activePicker) {
      setFormData({ ...formData, [activePicker]: value });
    }
  };

  const handleCapture = (uri: string) => {
    if (activePhotoField) {
      setFormData(prev => ({ ...prev, [activePhotoField]: uri }));
    }
  };

  const pickImage = async (field: keyof FormData) => {
    Alert.alert("Pilih Foto", "Pilih Sumber Foto", [
      {
        text: "Kamera",
        onPress: async () => {
             // Check/Request Vision Camera Permission
             if (!hasPermission) {
               const granted = await requestPermission();
               if (!granted) {
                 Alert.alert('Permission needed', 'Camera permission is required.');
                 return;
               }
             }
             setActivePhotoField(field);
             setCameraVisible(true);
        }
      },
      {
        text: "Galeri",
        onPress: async () => {
             const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ImagePicker.MediaTypeOptions.Images,
                allowsEditing: true,
                aspect: [4, 3],
                quality: 0.5,
            });
            if (!result.canceled) {
                setFormData(prev => ({ ...prev, [field]: result.assets[0].uri }));
            }
        }
      },
      { text: "Batal", style: "cancel" }
    ]);
  };

  const validateStep = (currentStep: Step): boolean => {
    switch (currentStep) {
      case 1:
        if (!formData.suratJalan || !formData.noKendaraan) {
       showAlert("Error", "Harap isi semua kolom yang wajib diisi", "warning");
      return false;
        }
        return true;
      case 2:
        if (!formData.frontPhoto) {
          showAlert("Error", "Harap isi semua kolom yang wajib diisi", "warning");
          return false;
        }
        if (!formData.tipeMotor || !formData.warna) {
          showAlert("Error", "Harap isi semua kolom yang wajib diisi", "warning");
          return false;
        }
        return true;
      case 3:
        if (!formData.framePhoto) {
          showAlert("Error", "Harap isi semua kolom yang wajib diisi", "warning");
          return false;
        }
        if (!formData.noRangka) {
          showAlert("Error", "Harap isi semua kolom yang wajib diisi", "warning");
          return false;
        }
        return true;
      case 4:
        if (!formData.enginePhoto) {
          showAlert("Error", "Harap isi semua kolom yang wajib diisi", "warning");
          return false;
        }
        if (!formData.noMesin) {
          showAlert("Error", "Harap isi semua kolom yang wajib diisi", "warning");
          return false;
        }
        return true;
      case 5:
        // Confirmation step usually doesn't have inputs to validate, effectively read-only review
        return true;
      case 6:
        if (!formData.printer) {
           showAlert("Mohon Lengkapi Data, Printer harus dipilih", "warning");
           return false;
        }
        return true;
      default:
        return true;
    }
  };

  const navNext = () => {
    if (!validateStep(step)) return;

    if (step < 6) setStep((prev) => (prev + 1) as Step);
    else {
        // Handle Finish
        router.push("/(tabs)/form");
    }
  };

  const navBack = () => {
    if (step > 1) setStep((prev) => (prev - 1) as Step);
    else {
      // Navigate back and refresh
      router.back();
      router.push("/(tabs)/form");
    }
  };

  const renderSelectionInput = (
    label: string,
    key: keyof FormData,
  ) => {
    const value = formData[key];
    const hasValue = value && value !== "";
    
    return (
      <View className="mb-4">
        <Text className="text-gray-700 text-sm font-medium mb-2">{label} <Text className="text-red-500">*</Text></Text>
        <TouchableOpacity
          onPress={() => setActivePicker(key)}
          className="flex-row justify-between items-center border border-gray-300 rounded-lg px-4 py-3 bg-white"
        >
          <Text className={hasValue ? "text-gray-900" : "text-gray-400"}>
            {value || "Select option"}
          </Text>
          <Ionicons name="chevron-down" size={20} color="#9CA3AF" />
        </TouchableOpacity>
      </View>
    );
  };

  const renderStep1 = () => (
    <View className="flex-1">
      <Text className="text-lg font-bold text-gray-900 mb-6 text-center">Form Masuk Gudang</Text>
      
      {renderSelectionInput("Surat Jalan", "suratJalan")}

      <View className="mb-6">
        <Text className="text-gray-700 text-sm font-medium mb-2">No Kendaraan Pengirim <Text className="text-red-500">*</Text></Text>
        <TextInput
          className="border border-gray-300 rounded-lg p-3 bg-white text-gray-900" 
          placeholder="D XXXX YY"
          value={formData.noKendaraan}
          onChangeText={(text) => setFormData({...formData, noKendaraan: text})}
        />
      </View>

      <View className="flex-row gap-4 mt-auto mb-6">
        <TouchableOpacity 
            onPress={navBack}
            className="flex-1 bg-black py-4 rounded-lg items-center"
        >
            <Text className="text-white font-bold">Keluar</Text>
        </TouchableOpacity>
        <TouchableOpacity 
            onPress={navNext}
            className="flex-1 bg-black py-4 rounded-lg items-center"
        >
            <Text className="text-white font-bold">Selanjutnya</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderPhotoStep = (
    title: string, 
    photoField: keyof FormData, 
    extraFields?: React.ReactNode
  ) => (
    <View className="flex-1">
      <Text className="text-lg font-bold text-gray-900 mb-4 text-center">{title}</Text>
      
      <View className="items-center mb-4">
        <View className="w-full aspect-square bg-white border border-gray-300 rounded-lg items-center justify-center mb-2 overflow-hidden">
            {formData[photoField] ? (
                <Image source={{ uri: formData[photoField] as string }} className="w-full h-full" resizeMode="cover" />
            ) : (
                <Ionicons name="close-outline" size={150} color="#000" />
            )}
        </View>
        <TouchableOpacity 
            onPress={() => pickImage(photoField)}
            className="w-full bg-black py-3 rounded-lg items-center"
        >
            <Text className="text-white font-bold">Ambil Foto</Text>
        </TouchableOpacity>
      </View>

      {extraFields}

      <View className="flex-row gap-4 mt-auto mb-6">
          <TouchableOpacity 
              onPress={navBack}
              className="flex-1 bg-black py-4 rounded-lg items-center"
          >
              <Text className="text-white font-bold">Kembali</Text>
          </TouchableOpacity>
          <TouchableOpacity 
              onPress={navNext}
              className="flex-1 bg-black py-4 rounded-lg items-center"
          >
              <Text className="text-white font-bold">Selanjutnya</Text>
          </TouchableOpacity>
      </View>
     
    </View>
  );

  const renderStep2 = () => renderPhotoStep("Tampak Depan", "frontPhoto", (
    <>
      {renderSelectionInput("Tipe Motor", "tipeMotor")}
      {renderSelectionInput("Warna", "warna")}
    </>
  ));

  const renderStep3 = () => renderPhotoStep("No Rangka", "framePhoto", (
    <View className="mb-4">
      <Text className="text-gray-700 text-sm font-medium mb-2">No Rangka <Text className="text-red-500">*</Text></Text>
      <TextInput
        className="border border-gray-300 rounded-lg p-3 bg-white text-gray-900" 
        value={formData.noRangka}
        onChangeText={(text) => setFormData({...formData, noRangka: text})}
      />
    </View>
  ));

  const renderStep4 = () => renderPhotoStep("No Mesin", "enginePhoto", (
    <View className="mb-4">
        <Text className="text-gray-700 text-sm font-medium mb-2">No Mesin <Text className="text-red-500">*</Text></Text>
        <TextInput
            className="border border-gray-300 rounded-lg p-3 bg-white text-gray-900" 
            value={formData.noMesin}
            onChangeText={(text) => setFormData({...formData, noMesin: text})}
        />
    </View>
  ));

  const renderStep5 = () => (
    <View className="flex-1">
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="mb-6">
          <Text className="text-2xl font-bold text-gray-900 mb-1">Summary Confirmation</Text>
          <Text className="text-gray-500 text-sm">Please review your entry details</Text>
        </View>

        {/* Photo Preview Card */}
        <View className="bg-white rounded-2xl p-4 mb-4 shadow-sm border border-gray-100">
          <Text className="text-sm font-semibold text-gray-700 mb-3">Vehicle Details</Text>
          <Image 
            // source={formData.frontPhoto ? { uri: formData.frontPhoto } : require('@/assets/images/motor.webp')}
             source={require('@/assets/images/motor.webp')}
            className="w-full h-48 rounded-xl" 
            resizeMode="cover" 
          />
          <View className="flex-row items-center justify-between mt-3">
            <View>
              <Text className="text-lg font-bold text-gray-900">{formData.tipeMotor || "No model selected"}</Text>
              <Text className="text-sm text-gray-500">{formData.warna || "No color selected"}</Text>
            </View>
          </View>
        </View>

        {/* Vehicle Information Card */}
        <View className="bg-white rounded-2xl p-4 mb-4 shadow-sm border border-gray-100">
          <Text className="text-sm font-semibold text-gray-700 mb-4">Vehicle Information</Text>
          
          <View className="space-y-3">
            <View className="flex-row justify-between items-center py-2 border-b border-gray-100">
              <Text className="text-gray-600 text-sm">Tipe Motor</Text>
              <Text className="text-gray-900 font-medium text-sm">{formData.tipeMotor}</Text>
            </View>
            
            <View className="flex-row justify-between items-center py-2 border-b border-gray-100">
              <Text className="text-gray-600 text-sm">Warna</Text>
              <Text className="text-gray-900 font-medium text-sm">{formData.warna}</Text>
            </View>
            
            <View className="flex-row justify-between items-center py-2 border-b border-gray-100">
              <Text className="text-gray-600 text-sm">No. Rangka</Text>
              <Text className="text-gray-900 font-medium text-sm">{formData.noRangka || "-"}</Text>
            </View>
            
            <View className="flex-row justify-between items-center py-2 border-b border-gray-100">
              <Text className="text-gray-600 text-sm">No. Mesin</Text>
              <Text className="text-gray-900 font-medium text-sm">{formData.noMesin || "-"}</Text>
            </View>
          </View>
        </View>

        {/* Delivery Information Card */}
        <View className="bg-white rounded-2xl p-4 mb-4 shadow-sm border border-gray-100">
          <Text className="text-sm font-semibold text-gray-700 mb-4">Delivery Information</Text>
          
          <View className="space-y-3">
            <View className="flex-row justify-between items-center py-2 border-b border-gray-100">
              <Text className="text-gray-600 text-sm">Surat Jalan</Text>
              <Text className="text-gray-900 font-medium text-sm">{formData.suratJalan}</Text>
            </View>
            
            <View className="flex-row justify-between items-center py-2">
              <Text className="text-gray-600 text-sm">No. Kendaraan Pengirim</Text>
              <Text className="text-gray-900 font-medium text-sm">{formData.noKendaraan || "-"}</Text>
            </View>
          </View>
        </View>

        {/* Info Box */}
        <View className="bg-blue-50 rounded-xl p-4 mb-4 flex-row">
          <Ionicons name="information-circle" size={20} color="#3B82F6" />
          <Text className="text-blue-700 text-xs ml-2 flex-1">
            Harap verifikasi bahwa semua informasi sudah benar sebelum melanjutkan ke langkah berikutnya.
          </Text>
        </View>

        <View className="h-4" />
      </ScrollView>

      {/* Fixed Bottom Button */}
      <View className="bg-white pt-4 pb-6 px-0 border-t border-gray-100">
        <TouchableOpacity 
          onPress={navNext}
          className="w-full bg-blue-600 py-4 rounded-xl items-center shadow-sm"
        >
          <Text className="text-white font-bold text-base">Confirm & Continue</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderStep6 = () => (
    <View className="flex-1">
         <Text className="text-lg font-bold text-gray-900 mb-4 text-center">Cetak Barcode</Text>
          
           <View className="w-full aspect-square bg-white border border-gray-300 rounded-lg items-center justify-center mb-4 overflow-hidden">
                {/* Mock Barcode Preview */}
                <Ionicons name="qr-code-outline" size={150} color="#000" />
            </View>

           <TouchableOpacity 
            className="w-full bg-black py-3 rounded-lg items-center mb-6"
            onPress={() => Alert.alert("Print", "Printing barcode...")}
           >
                <Text className="text-white font-bold">Cetak Barcode</Text>
           </TouchableOpacity>

           {renderSelectionInput("Printer", "printer")}

           <View className="flex-row gap-4 mt-auto mb-6">
                <TouchableOpacity 
                    onPress={navNext}
                    className="flex-1 bg-black py-4 rounded-lg items-center"
                >
                    <Text className="text-white font-bold">End</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                    onPress={navNext} // Next here goes to home essentially as it's the last step
                    className="flex-1 bg-black py-4 rounded-lg items-center"
                >
                    <Text className="text-white font-bold">Next</Text>
                </TouchableOpacity>
           </View>
    </View>
  );

  return (
    <SafeAreaView className="flex-1 bg-white">
      {isLoading ? (
         <View className="flex-1 items-center justify-center bg-gray-50">
       <Text className="text-sm text-gray-900 mb-2 font-bold">Loading...</Text>
        <ActivityIndicator size="large" color="#000" />
      </View>
      ) : (
        <View className="flex-1 px-6 pt-4">
          {step === 1 && renderStep1()}
          {step === 2 && renderStep2()}
          {step === 3 && renderStep3()}
          {step === 4 && renderStep4()}
          {step === 5 && renderStep5()}
          {step === 6 && renderStep6()}
        </View>
      )}

      <SelectionModal
        visible={!!activePicker}
        title={getModalTitle()}
        options={getModalOptions()}
        onClose={() => setActivePicker(null)}
        onSelect={handleSelection}
        selectedValue={activePicker ? formData[activePicker] as string : undefined}
      />
      
      <CameraModal 
        visible={cameraVisible}
        onClose={() => setCameraVisible(false)}
        onCapture={handleCapture}
      />

         <AlertModal
        visible={alertVisible}
        title={alertTitle}
        message={alertMessage}
        type={alertType}
        onClose={() => setAlertVisible(false)}
        buttonText="Mengerti"
      />

    </SafeAreaView>
    
  );
}
