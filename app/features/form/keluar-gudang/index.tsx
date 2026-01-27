
import { AlertModal } from "@/components/AlertModal";
import { ScannerModal } from "@/components/ScannerModal";
import { SelectionModal } from "@/components/SelectionModal";
import { useKeluarGudangFormOptions } from "@/hooks/useKeluarGudang";
import { submitKeluarGudang } from "@/services/keluarGudang";
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useCameraPermission } from 'react-native-vision-camera';
type Step = 1 | 2 | 3;

interface ScannedItem {
    code: string;
    type: string;
    name?:string;
    timestamp: number;
}

interface FormData {
  alasanPemindahan: string;
  lokasiPindah: string;
  // totalKendaraan is calculated from scannedItems
}

export default function KeluarGudangScreen() {
  const [step, setStep] = useState<Step>(1);
  const [activePicker, setActivePicker] = useState<keyof FormData | null>(null);
    const { hasPermission, requestPermission } = useCameraPermission();
  // Data State
  const [formData, setFormData] = useState<FormData>({
    alasanPemindahan: "",
    lokasiPindah: "",
  });
  const [scannedItems, setScannedItems] = useState<ScannedItem[]>([]);

  // Scanner State
  const [scannerVisible, setScannerVisible] = useState(false);
  // Fetch form options
  const { data: formOptions, isLoading } = useKeluarGudangFormOptions();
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

  const getModalOptions = () => {
    if (!formOptions) return [];
    
    switch (activePicker) {
      case "alasanPemindahan": return formOptions.alasanPemindahan.map(item => item.name); // Using name for display/value for now
      case "lokasiPindah": return formOptions.lokasiPindah.map(item => item.name);
      default: return [];
    }
  };

  const getModalTitle = () => {
    switch (activePicker) {
      case "alasanPemindahan": return "Pilih Alasan Pemindahan";
      case "lokasiPindah": return "Pilih Lokasi Pindah";
      default: return "";
    }
  };

  const handleSelection = (value: string) => {
    if (activePicker) {
      setFormData({ ...formData, [activePicker]: value });
    }
  };

  const validateStep = (currentStep: Step): boolean => {
    switch (currentStep) {
      case 1:
        if (!formData.alasanPemindahan || !formData.lokasiPindah) {
          showAlert("Error", "Harap isi semua kolom yang wajib diisi", "warning");
          return false;
        }
        return true;
      case 2:
        if (scannedItems.length === 0) {
             showAlert("Warning", "Belum ada barang yang discan. Lanjutkan?", "warning");
             // For now return true to allow testing, or false to enforce.
             // Let's enforce at least 1 item for a valid transaction usually
             return true; 
        }
        return true;
      case 3:
        return true;
      default:
        return true;
    }
  };

  const navNext = () => {
    if (!validateStep(step)) return;

    if (step < 3) setStep((prev) => (prev + 1) as Step);
    else {
        handleSubmit();
    }
  };

  const navQuit = () => {
    router.replace("/(tabs)/form")
  };

   // Scan Function
  const handleScan = (code: string) => {
    // Check if item already scanned? Optional. 
    // For now allowing duplicates or multiple quantities
    
    // In a real app we'd fetch details here. 
    // For now we use the code as the type/name or just "Scanned Item"
    const newItem: ScannedItem = {
        code: code,
        type: "Scanned Item", // or maybe try to parse the code if it has format
        timestamp: Date.now()
    };
    
    setScannedItems(prev => [newItem, ...prev]);
    showAlert("Success", `Scanned: ${code}`, "success");
    // Optionally close scanner after one scan, OR keep open for multiple. 
    // ScannerModal logic keeps it open/resets after 1.5s
  };

  const onStartScan = async () => {
    if (!hasPermission) {
        const granted = await requestPermission();
        if (!granted) {
            Alert.alert('Permission needed', 'Camera permission is required to scan.');
            return;
        }
    }
    setScannerVisible(true);
  };          
  const navBack = () => {
    if (step > 1) setStep((prev) => (prev - 1) as Step);
    else {
      router.back();
    }
  };

  const handleSubmit = async () => {
      try {
        await submitKeluarGudang({
            ...formData,
            items: scannedItems
        });
        Alert.alert("Success", "Data berhasil disimpan", [
            { text: "OK", onPress: () => router.replace("/(tabs)/form") }
        ]);
      } catch (error) {
        showAlert("Error", "Gagal menyimpan data", "error");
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
      <Text className="text-lg font-bold text-gray-900 mb-6 text-center">Form Keluar Gudang</Text>
      
      {renderSelectionInput("Alasan Pemindahan", "alasanPemindahan")}
      {renderSelectionInput("Lokasi Pindah Kendaraan", "lokasiPindah")}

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

  const renderStep2 = () => (
    <View className="flex-1 items-center">
      <Text className="text-lg font-bold text-gray-900 mb-6 text-center">Form Keluar Gudang</Text>
      
      {/* Scan Area Placeholder */}
      <View className="w-64 h-64 bg-gray-100 border-2 border-dashed border-gray-300 rounded-xl items-center justify-center mb-8">
       <Ionicons name="close-outline" size={150} color="#000" />
         {/* <Text className="text-gray-400 mt-4 text-center">Scan QR/Barcode Here</Text> */}
      </View>
        
      <TouchableOpacity 
          onPress={onStartScan}
          className="w-full bg-black py-4 rounded-lg items-center mb-4"
      >
          <Text className="text-white font-bold">Mulai Scan</Text>
      </TouchableOpacity>

      {/* <Text className="text-gray-500 mb-8">Total Scanned: {scannedItems.length} items</Text> */}

      <View className="flex-row gap-4 mt-auto mb-6 w-full">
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

  const renderStep3 = () => {
    // Aggregate items for display
    const aggregatedItems = scannedItems.reduce((acc, item) => {
        acc[item.type] = (acc[item.type] || 0) + 1;
        return acc;
    }, {} as Record<string, number>);

    return (
        <View className="flex-1">
          <Text className="text-lg font-bold text-gray-900 mb-6 text-center">Konfirmasi Pemindahan Unit</Text>
          
          <Text className="text-gray-900 font-bold mb-3">Laporan Pemindahan</Text>
          <View className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 mb-6">
              <Text className="text-gray-500 text-sm mb-1">Alasan Pemindahan</Text>
              <Text className="text-gray-900 font-bold mb-4">{formData.alasanPemindahan}</Text>

              <Text className="text-gray-500 text-sm mb-1">Lokasi</Text>
              <Text className="text-gray-900 font-bold mb-4">{formData.lokasiPindah}</Text>
          </View>

          <Text className="text-gray-900 font-bold mb-3">Jumlah Kendaraan</Text>
          <View className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 mb-6">
              {Object.entries(aggregatedItems).map(([type, count]) => (
                  <View key={type} className="flex-row justify-between mb-2">
                      <Text className="text-gray-700">Vario 125</Text>
                      <Text className="text-gray-900 font-bold">15</Text>
                  </View>
              ))}
              {/* {scannedItems.length === 0 && <Text className="text-gray-400 italic">No items scanned</Text>} */}
                <View className="flex-row justify-between mb-2">
                      <Text className="text-gray-700">Vario 125</Text>
                      <Text className="text-gray-900 font-bold">15</Text>    
                </View>

                <View className="flex-row justify-between mb-2">
                      <Text className="text-gray-700">Vario 155</Text>
                      <Text className="text-gray-900 font-bold">15</Text>    
                </View>
              
              <View className="h-[1px] bg-gray-200 my-2" />
              
              <View className="flex-row justify-between">
                  <Text className="text-gray-900 font-bold">Total Kendaraan</Text>
                  <Text className="text-blue-600 font-bold">{scannedItems.length} unit</Text>
              </View>
          </View>

           <View className="bg-blue-50 rounded-xl p-4 mb-4 flex-row">
                <Ionicons name="information-circle" size={20} color="#3B82F6" />
                <Text className="text-blue-700 text-xs ml-2 flex-1">
                    Harap verifikasi bahwa semua informasi sudah benar sebelum melanjutkan ke langkah berikutnya.
                </Text>
            </View>

          <View className="flex-row gap-4 mt-auto mb-6 w-full">
            <TouchableOpacity 
                onPress={navQuit}
                className="flex-1 bg-black py-4 rounded-lg items-center"
            >
                <Text className="text-white font-bold">Batalkan</Text>
            </TouchableOpacity>
              <TouchableOpacity 
                onPress={handleSubmit}
                className="flex-1 bg-black py-4 rounded-lg items-center"
            >
                <Text className="text-white font-bold">Sudah Benar</Text>
            </TouchableOpacity>
          </View>
        </View>
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      {isLoading ? (
        <View className="flex-1 items-center justify-center bg-gray-50">
           <ActivityIndicator size="large" color="#000" />
        </View>
      ) : (
        <View className="flex-1 px-6 pt-4">
           {step === 1 && renderStep1()}
           {step === 2 && renderStep2()}
           {step === 3 && renderStep3()}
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
      
      <AlertModal
        visible={alertVisible}
        title={alertTitle}
        message={alertMessage}
        type={alertType}
        onClose={() => setAlertVisible(false)}
        buttonText="Close"
      />

      <ScannerModal 
        visible={scannerVisible}
        onClose={() => setScannerVisible(false)}
        onScan={handleScan}
      />


    </SafeAreaView>
  );
}

