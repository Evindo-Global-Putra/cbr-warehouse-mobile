import { AlertModal } from "@/components/AlertModal";
import { CameraModal } from "@/components/CameraModal";
import { SelectionModal } from "@/components/SelectionModal";
import { useLoadingGudangFormOptions } from "@/hooks/useLoadingGudang";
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

type Step = 1 | 2 | 3 | 4;

interface FormData {
  purchaseOrder: string;
  noContainer: string;
  noSeal: string;
  noKendaraanAngkut: string;
  loadingPhoto: string | null;
  noInduk:string;
  tipeMotor:string;
  warna:string;
  noRangka:string;
  noMesin:string;
  jumlahKendaraan:[];
  noShipment:string;
}

export default function LoadingGudangScreen() {
  const [step, setStep] = useState<Step>(1);
  const [activePicker, setActivePicker] = useState<keyof FormData | null>(null);
  
  // Fetch form options from API with fallback to default data
  const { data: formOptions, isLoading } = useLoadingGudangFormOptions();
  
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
    purchaseOrder: "",
    noContainer: "",
    noSeal: "",
    noKendaraanAngkut: "",
    loadingPhoto: null,
    noInduk:"",
    tipeMotor:"",
    warna:"",
    noRangka:"",
    noMesin:"",
    jumlahKendaraan:[],
    noShipment:"",
  });

  // Form options are loaded but fields remain empty until user selects

  const getModalOptions = () => {
    if (!formOptions) return [];
    
    switch (activePicker) {
      case "purchaseOrder": return formOptions.purchaseOrder.map(item => item.code);
      default: return [];
    }
  };

  const getModalTitle = () => {
    switch (activePicker) {
      case "purchaseOrder": return "Pilih Purchase Order";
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
        if (!formData.purchaseOrder || !formData.noContainer ||  !formData.noSeal || !formData.noKendaraanAngkut ) {
       showAlert("Error", "Harap isi semua kolom yang wajib diisi", "warning");
      return false;
        }
        return true;
      case 2:
        if (!formData.loadingPhoto) {
          showAlert("Error", "Harap isi semua kolom yang wajib diisi", "warning");
          return false;
        }
        return true;
      default:
        return true;
    }
  };

  const navNext = () => {
    if (!validateStep(step)) return;

    if (step < 4) setStep((prev) => (prev + 1) as Step);
    else {
        // Handle Finish
        router.push("/(tabs)");
    }
  };

  const navBack = () => {
    if (step > 1) setStep((prev) => (prev - 1) as Step);
    else {
      // Navigate back and refresh
      router.back();
      router.push("/(tabs)");
    }
  };

  const navEnd = () => {
      // Navigate back and refresh
      router.push("/(tabs)/form");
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
      <Text className="text-lg font-bold text-gray-900 mb-6 text-center">Form Loading</Text>
      
      {renderSelectionInput("No Purchasing Order", "purchaseOrder")}

      <View className="mb-6">
        <Text className="text-gray-700 text-sm font-medium mb-2">No Container <Text className="text-red-500">*</Text></Text>
        <TextInput
          className="border border-gray-300 rounded-lg p-3 bg-white text-gray-900" 
          placeholder="D XXXX YY"
          value={formData.noContainer}
          onChangeText={(text) => setFormData({...formData, noContainer: text})}
        />
      </View>

       <View className="mb-6">
        <Text className="text-gray-700 text-sm font-medium mb-2">No Seal <Text className="text-red-500">*</Text></Text>
        <TextInput
          className="border border-gray-300 rounded-lg p-3 bg-white text-gray-900" 
          placeholder="D XXXX YY"
          value={formData.noSeal}
          onChangeText={(text) => setFormData({...formData, noSeal: text})}
        />
       </View>

         <View className="mb-6">
        <Text className="text-gray-700 text-sm font-medium mb-2">No Kendaraan Angkut <Text className="text-red-500">*</Text></Text>
        <TextInput
          className="border border-gray-300 rounded-lg p-3 bg-white text-gray-900" 
          placeholder="D XXXX YY"
          value={formData.noKendaraanAngkut}
          onChangeText={(text) => setFormData({...formData, noKendaraanAngkut: text})}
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

  const renderStep2 = () => renderPhotoStep("Foto Loading", "loadingPhoto", (
    <></>
  ));

  const renderStep3 = () => (
    <View className="flex-1 rounded-2xl">
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="mb-6">
          <Text className="text-2xl font-bold text-gray-900 mb-1">Konfirmasi</Text>
          <Text className="text-gray-500 text-sm">Silakan tinjau detail Formulir Loading Anda.</Text>
        </View>

        {/* Vehicle Information Card */}
        <View className="bg-white rounded-3xl p-4 mb-4 shadow-sm border border-gray-100">
        
          <View className="space-y-3">
            <View className="flex-col justify-start items-left py-6 border-b border-gray-100">
              <Text className="text-gray-900 text-md">No Induk</Text>
              {/* <Text className="text-gray-900 font-medium text-sm">{formData.noInduk}</Text> */}
                <Text className="text-gray-600 py-2 font-medium text-sm">Sample Data</Text>
            </View>
            
           <View className="flex-col justify-start items-left py-6 border-b border-gray-100">
              <Text className="text-gray-900 text-sm">Tipe Motor</Text>
              {/* <Text className="text-gray-600 font-medium text-sm">{formData.tipeMotor}</Text> */}
               <Text className="text-gray-600 py-2 font-medium text-sm">Sample Data</Text>
            </View>
            
           <View className="flex-col justify-start items-left py-6 border-b border-gray-100">
              <Text className="text-gray-900 text-sm">Warna</Text>
              {/* <Text className="text-gray-900 font-medium text-sm">{formData.warna}</Text> */}
               <Text className="text-gray-600 py-2 font-medium text-sm">Sample Data</Text>
            </View>

             <View className="flex-col justify-start items-left py-6 border-b border-gray-100">
              <Text className="text-gray-900 text-sm">No. Rangka</Text>
              {/* <Text className="text-gray-900 font-medium text-sm">{formData.noRangka}</Text> */}
               <Text className="text-gray-600 py-2 font-medium text-sm">Sample Data</Text>
            </View>
            
            <View className="flex-col justify-start items-left py-6 border-gray-100">
              <Text className="text-gray-900 text-sm">No. Mesin</Text>
              {/* <Text className="text-gray-900 font-medium text-sm">{formData.noMesin}</Text> */}
               <Text className="text-gray-600 py-2 font-medium text-sm">Sample Data</Text>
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

    const renderStep4 = () => (
    <View className="flex-1">
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
  
      
        {/* Vehicle Information Card */}
        <View className="bg-white rounded-2xl p-4 mb-4 shadow-sm border border-gray-100">
          <Text className="text-md font-semibold text-gray-700 mb-4">Daftar Konfirmasi</Text>
          
          <View className="space-y-3">
            <View className="flex-col justify-start items-left py-2 border-b border-gray-100">
              <Text className="text-gray-900 text-md">Jumlah Kendaraan</Text>
              {/* <Text className="text-gray-600 font-medium text-sm">{formData.jumlahKendaraan}</Text> */}
               <Text className="text-gray-600 font-medium text-sm py-2">Sample Data</Text>
            </View>
            
            <View className="flex-col justify-start items-left py-2 border-b border-gray-100">
              <Text className="text-gray-900 text-md">No. Purchasing Order</Text>
                <Text className="text-gray-600 font-medium text-sm py-2">Sample Data</Text>
              {/* <Text className="text-gray-600 font-medium text-sm">{formData.purchaseOrder }</Text> */}
            </View>
            
            <View className="flex-col justify-start items-left py-2 border-b border-gray-100">
              <Text className="text-gray-900 text-md">No. Shipment</Text>
                <Text className="text-gray-600 font-medium text-sm py-2">Sample Data</Text>
              {/* <Text className="text-gray-600 font-medium text-sm">{formData.noShipment}</Text> */}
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
       <View className="flex-row gap-4 mt-auto mb-6">
          <TouchableOpacity 
              onPress={navEnd}
              className="flex-1 bg-black py-4 rounded-lg items-center"
          >
              <Text className="text-white font-bold">Selesai</Text>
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

  return (
    <SafeAreaView className="flex-1 bg-white">
      {isLoading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#000" />
          <Text className="text-gray-600 mt-4">Loading form data...</Text>
        </View>
      ) : (
        <View className="flex-1 px-6 pt-4">
          {step === 1 && renderStep1()}
          {step === 2 && renderStep2()}
          {step === 3 && renderStep3()}
          {step === 4 && renderStep4()}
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
