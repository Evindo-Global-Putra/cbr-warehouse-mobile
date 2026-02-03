import { AlertModal } from "@/components/AlertModal";
import { ConfirmModal } from "@/components/ConfirmModal";
import { ScannerModal } from "@/components/ScannerModal";
import { SelectionModal } from "@/components/SelectionModal";
import { useLoadingGudangFormOptions } from "@/hooks/useLoadingGudang";
import { LoadingGudangItem, LoadingGudangSubmitData, ScannedItem, submitLoadingGudang } from "@/services/loadingGudang";
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from "expo-linear-gradient";
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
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
  noShipment: string;
  totalItems: string;
}

const parseQRCodeData = (data: string): Partial<ScannedItem> | null => {
  try {
    const lines = data.split('\n');
    const result: any = {};
    
    lines.forEach(line => {
      const lowerLine = line.toLowerCase();
      if (lowerLine.includes('tipe motor:')) result.tipeMotor = line.substring(line.toLowerCase().indexOf('tipe motor:') + 11).trim();
      if (lowerLine.includes('warna:')) result.warna = line.substring(line.toLowerCase().indexOf('warna:') + 6).trim();
      if (lowerLine.includes('nomor rangka:')) result.noRangka = line.substring(line.toLowerCase().indexOf('nomor rangka:') + 13).trim();
      if (lowerLine.includes('nomor mesin:')) result.noMesin = line.substring(line.toLowerCase().indexOf('nomor mesin:') + 12).trim();
      // Try to find 'nomor induk' if available, otherwise it will remain undefined
      if (lowerLine.includes('nomor induk:')) result.noInduk = line.substring(line.toLowerCase().indexOf('nomor induk:') + 12).trim();
    });

    if (result.tipeMotor && result.warna && result.noRangka && result.noMesin) {
       // Ensure noInduk is populated if missing, or handle it downstream
       if (!result.noInduk) result.noInduk = "-";
      return result;
    }
    return null;
  } catch {
    return null;
  }
};

export default function LoadingGudangScreen() {
  const [step, setStep] = useState<Step>(1);
  const [activePicker, setActivePicker] = useState<keyof FormData | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
    
  // Fetch form options from API with fallback to default data
  const { data: formOptions, isLoading } = useLoadingGudangFormOptions();
  
  // Scanner State
  const [scannerVisible, setScannerVisible] = useState(false);
  const [currentScannedItem, setCurrentScannedItem] = useState<ScannedItem | null>(null);
  const [hasScanned, setHasScanned] = useState(false);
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

   const [confirmModalVisible, setConfirmModalVisible] = useState(false);

  const [formData, setFormData] = useState<FormData>({
    purchaseOrder: "",
    noContainer: "",
    noSeal: "",
    noKendaraanAngkut: "",
    loadingPhoto: null,
    noShipment: "",
    totalItems: "",
  });

  const [scannedItems, setScannedItems] = useState<ScannedItem[]>([]);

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
      case "purchaseOrder": return "Pilih nomor pembelian";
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

  const handleScan = (code: string) => {
    const parsedData = parseQRCodeData(code);
    if (parsedData) {
        const newItem: ScannedItem = {
            tipeMotor: parsedData.tipeMotor!,
            warna: parsedData.warna!,
            noRangka: parsedData.noRangka!,
            noMesin: parsedData.noMesin!,
            noInduk: parsedData.noInduk || "-",
        };
        
        setTimeout(() => {
            setCurrentScannedItem(newItem);
            setHasScanned(true);
            setScannerVisible(false);
        }, 500);
    } else {
        if (scannerVisible) setScannerVisible(false);
        setTimeout(() => {
             showAlert("Gagal", `QR Code tidak valid.\nRaw: ${code}`, "error");
        }, 500);
    }
  };

  const handleAddNext = () => {
    if (currentScannedItem) {
        setScannedItems(prev => [...prev, currentScannedItem]);
        setCurrentScannedItem(null);
        setHasScanned(false);
    }
  };

    const handleSubmit = async () => {
        try {
          const loadingGudangItem: LoadingGudangItem = {
              ...formData,
              items: scannedItems
          };

          const submitData: LoadingGudangSubmitData = {
              data: {
                  items: [loadingGudangItem]
              }
          };

          await submitLoadingGudang(submitData);
          Alert.alert("Success", "Form Berhasil Dikirim", [
              { text: "Selesai", onPress: () => router.replace("/(tabs)/form") }
          ]);
        } catch (error) {
          showAlert("Error", "Gagal menyimpan data", "error");
        }
    };

  const validateStep = (currentStep: Step): boolean => {
      const newErrors: Record<string, string> = {};
    let isValid = true;

    switch (currentStep) {
      case 1:
        if (!formData.purchaseOrder?.trim()) { 
            newErrors.purchaseOrder = "Nomor pembelian wajib diisi"; 
            isValid = false; 
        }
        if (!formData.noContainer?.trim()) { 
            newErrors.noContainer = "Nomor kendaraan kontainer wajib diisi"; 
            isValid = false; 
        }
        if (!formData.noSeal?.trim()) { 
            newErrors.noSeal = "Nomor segel wajib diisi"; 
            isValid = false; 
        }
        if (!formData.noKendaraanAngkut?.trim()) { 
            newErrors.noKendaraanAngkut = "Nomor kendaraan angkut wajib diisi"; 
            isValid = false; 
        }
         break;
        // return isValid;
      case 2:
        if (!hasScanned) {
          showAlert("Warning", "Belum ada barang yang discan.", "warning");
          return false;
        }
        return true;
      default:
        return true;
    }
     setErrors(newErrors);
    if (!isValid) {
      showAlert("Kesalahan", "Harap lengkapi semua kolom yang wajib diisi", "warning");
    }
    return isValid;
  };

  const navNext = () => {
    if (!validateStep(step)) return;

    if (step === 2) {
        if (currentScannedItem) {
            setScannedItems(prev => [...prev, currentScannedItem]);
            setCurrentScannedItem(null);
            setHasScanned(false);
            setStep(3);
        } else if (scannedItems.length > 0) {
             setStep(3);
        }
    } else if (step < 4) {
        setStep((prev) => (prev + 1) as Step);
    } else {
        // Handle Finish
        router.push("/(tabs)");
    }
  };

   const navQuit = () => {
      // Navigate back and refresh
      router.push("/(tabs)/form");
  };

  const navBack = () => {
    if (step > 1) setStep((prev) => (prev - 1) as Step);
    else {
      // Navigate back and refresh
      router.back();
      // router.push("/(tabs)");
    }
  };

  const navEnd = () => {
    setConfirmModalVisible(true);
      // Navigate back and refresh
      // router.push("/(tabs)/form");
  };

  const renderSelectionInput = (
    label: string,
    key: Exclude<keyof FormData, "items">,
  ) => {
    const value = formData[key];
    const hasValue = value && value !== "";
    
    return (
      <View className="mb-4">
        <Text className="text-gray-700 text-sm font-medium mb-2">{label} <Text className="text-red-500">*</Text></Text>
        <TouchableOpacity
          onPress={() => setActivePicker(key)}
          className={`flex-row justify-between items-center border ${errors[key] ? "border-red-500" : "border-gray-300"} rounded-lg px-4 py-3 bg-white`}
        >
          <Text className={hasValue ? "text-gray-900" : "text-gray-400"}>
            {value || "Pilih Opsi"}
          </Text>
          <Ionicons name="chevron-down" size={20} color="#9CA3AF" />
        </TouchableOpacity>
        {errors[key] && (
          <Text className="text-red-500 text-xs mt-1">{errors[key]}</Text>
        )}
      </View>
    );
  };

  const renderStep1 = () => (
     <KeyboardAvoidingView 
        behavior={Platform.OS === "ios" ? "padding" : "height"} 
        style={{ flex: 1 }}
      >
        <ScrollView 
          contentContainerStyle={{ flexGrow: 1}} 
          showsVerticalScrollIndicator={false}
          className="flex-1 mb-12"
        >
    <View className="flex-1">
      {/* <Text className="text-lg font-bold text-gray-900 mb-6 text-center">Form Loading</Text> */}
      
      {renderSelectionInput("Nomor Pesanan Pembelian", "purchaseOrder")}

      <View className="mb-4">
        <Text className="text-gray-700 text-sm font-medium mb-2">Nomor Kendaraan Kontainer <Text className="text-red-500">*</Text></Text>
        <TextInput
        className={`border ${errors.noContainer ? "border-red-500" : "border-gray-300"} rounded-lg p-3 bg-white text-gray-900`}
          placeholder="Masukan nomor kendaraan kontainer"
          value={formData.noContainer}
          onChangeText={(text) => {
            setFormData({...formData, noContainer: text.toUpperCase()});
            if(errors.noContainer) setErrors({...errors, noContainer: ""});
        }}
        />
        {errors.noContainer && <Text className="text-red-500 text-xs mt-1 mb-2">{errors.noContainer}</Text>}
      </View>

       <View className="mb-4">
        <Text className="text-gray-700 text-sm font-medium mb-2">Nomor Segel <Text className="text-red-500">*</Text></Text>
        <TextInput
           className={`border ${errors.noSeal ? "border-red-500" : "border-gray-300"} rounded-lg p-3 bg-white text-gray-900`}
          placeholder="Masukan nomor segel"
          value={formData.noSeal}
          onChangeText={(text) => {
            setFormData({...formData, noSeal: text.toUpperCase()});
            if(errors.noSeal) setErrors({...errors, noSeal: ""});
          }}
        />
        {errors.noSeal && <Text className="text-red-500 text-xs mt-1 mb-2">{errors.noSeal}</Text>}
       </View>

        <View className="mb-4">
        <Text className="text-gray-700 text-sm font-medium mb-2">Nomor Kendaraan Angkut <Text className="text-red-500">*</Text></Text>
        <TextInput
          className={`border ${errors.noKendaraanAngkut ? "border-red-500" : "border-gray-300"} rounded-lg p-3 bg-white text-gray-900`}
          placeholder="Masukan nomor kendaraan angkut"
          value={formData.noKendaraanAngkut}
           onChangeText={(text) => {
            setFormData({...formData, noKendaraanAngkut: text.toUpperCase()});
            if(errors.noKendaraanAngkut) setErrors({...errors, noKendaraanAngkut: ""});
          }}
        />
         {errors.noKendaraanAngkut && <Text className="text-red-500 text-xs mt-1 mb-2">{errors.noKendaraanAngkut}</Text>}
       </View>

      <View className="flex-row gap-4 mt-auto mb-20">
        <TouchableOpacity 
            onPress={navBack}
            className="flex-1 bg-[#DC2626] h-[40px] rounded-lg items-center justify-center"
        >
            <Text className="text-white text-sm font-bold">Keluar</Text>
        </TouchableOpacity>
        <TouchableOpacity 
            onPress={navNext}
            className="flex-1"
        >
          <LinearGradient
            colors={['#1E57E2', '#18367F']}
            start={{ x: 0, y: 0 }}
            end={{ x: 0, y: 1 }}
            style={{ borderRadius: 8 }}
            className="h-[40px] items-center justify-center"
          >
            <Text className="text-white text-sm font-bold">Selanjutnya</Text>
          </LinearGradient>
        </TouchableOpacity>
        </View>
    </View>
     </ScrollView>
      </KeyboardAvoidingView>
  );

  const renderStep2 = () => (
    <View className="flex-1">
      <View className="items-center">
       {!hasScanned && (
          <View className="w-full aspect-square bg-gray-50 border-2 border-dashed border-gray-300 rounded-2xl items-center justify-center mb-2 overflow-hidden">
             <Ionicons name="close-outline" size={300} color="#000" />
          </View>
       )}
      </View>

      <View className="items-center">
       {hasScanned && (
        <View className="w-full bg-white border border-gray-200 rounded-2xl p-4 shadow-sm mb-2">
              <View className="items-center mb-4">
                  <Ionicons name="checkmark-circle" size={48} color="#10B981" />
                  <Text className="text-gray-900 font-bold text-lg mt-2">{currentScannedItem?.tipeMotor}</Text>
                  <Text className="text-gray-500">{currentScannedItem?.noRangka}</Text>
              </View>
              
              <View className="space-y-3">
                  <View className="flex-row justify-between py-2 border-b border-gray-100">
                      <Text className="text-gray-500 text-sm">Tipe</Text>
                      <Text className="text-gray-900 font-semibold">{currentScannedItem?.tipeMotor}</Text>
                  </View>
                   <View className="flex-row justify-between py-2 border-b border-gray-100">
                      <Text className="text-gray-500 text-sm">Warna</Text>
                      <Text className="text-gray-900 font-semibold">{currentScannedItem?.warna}</Text>
                  </View>
                   <View className="flex-row justify-between py-2 border-b border-gray-100">
                      <Text className="text-gray-500 text-sm">No Rangka</Text>
                      <Text className="text-gray-900 font-semibold">{currentScannedItem?.noRangka}</Text>
                  </View>
                   <View className="flex-row justify-between py-2">
                      <Text className="text-gray-500 text-sm">No Mesin</Text>
                      <Text className="text-gray-900 font-semibold">{currentScannedItem?.noMesin}</Text>
                  </View>
              </View>
          </View>
       )}
      </View>
        
      <View className="w-full mt-4">
        {hasScanned ? (
            <View className="space-y-3">
                <TouchableOpacity
                    onPress={handleAddNext}
                    className="w-full py-3 rounded-xl mb-4 items-center bg-[#10B981]"
                >
                    <Text className="text-white text-sm font-semibold">Scan Lagi (Tambah Item)</Text>
                </TouchableOpacity>

                {/* <TouchableOpacity
                    onPress={handleFinish}
                    className="w-full"
                >
                    <LinearGradient
                        colors={['#1E57E2', '#18367F']}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 0, y: 1 }}
                        style={{ borderRadius: 12 }}
                        className="py-3 items-center justify-center"
                    >
                        <Text className="text-white text-sm font-bold">Selesai</Text>
                    </LinearGradient>
                </TouchableOpacity> */}
            </View>
        ) : (
            <TouchableOpacity 
                onPress={onStartScan}
                className="w-full py-3 rounded-xl items-center mb-4 bg-[#10B981]"
            >
                <Text className="text-white text-sm font-bold">Mulai Scan</Text>
            </TouchableOpacity> 
        )}
      </View> 

     <View className="flex-row gap-4 mt-auto mb-32">
             <TouchableOpacity 
                 onPress={navBack}
                 className="flex-1 bg-[#DC2626] py-3 rounded-lg items-center justify-center"
             >
                 <Text className="text-white text-sm font-bold">Kembali</Text>
             </TouchableOpacity>
             <TouchableOpacity 
                 onPress={navNext}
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
    </View>
  );

  const renderStep3 = () => (
    <View className="flex-1 rounded-2xl">
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="mb-6">
          <Text className="text-2xl font-bold text-gray-900 mb-1">Konfirmasi</Text>
          <Text className="text-black text-sm">Silakan tinjau detail formulir loading Anda.</Text>
        </View>

        {/* Vehicle Information Card */}
        {/* Scanned Items List */}
        {scannedItems.length > 0 ? (
          scannedItems.map((item, index) => (
            <View key={index} className="bg-white rounded-3xl p-4 mb-4 shadow-sm border border-gray-100">
              <View className="space-y-3">
                 <View className="flex-row justify-between mb-2">
                    <Text className="font-bold text-gray-900">Item #{index + 1}</Text>
                 </View>
                <View className="flex-col justify-start items-left mt-2 border-b border-gray-100">
                  <Text className="text-gray-900 text-md">Nomor Induk</Text>
                    <Text className="text-gray-600 py-2 font-medium text-sm">{item.noInduk}</Text>
                </View>
                
               <View className="flex-col justify-start items-left py-2 mt-2 border-b border-gray-100">
                  <Text className="text-gray-900 text-sm">Tipe Motor</Text>
                   <Text className="text-gray-600 py-2 font-medium text-sm">{item.tipeMotor}</Text>
                </View>
                
               <View className="flex-col justify-start items-left py-2 mt-2 border-b border-gray-100">
                  <Text className="text-gray-900 text-sm">Warna</Text>
                   <Text className="text-gray-600 py-2 font-medium text-sm">{item.warna}</Text>
                </View>

                 <View className="flex-col justify-start items-left py-2 mt-2 border-b border-gray-100">
                  <Text className="text-gray-900 text-sm">Nomor Rangka</Text>
                   <Text className="text-gray-600 py-2 font-medium text-sm">{item.noRangka}</Text>
                </View>
                
                <View className="flex-col justify-start items-left py-2 mt-2 border-gray-100">
                  <Text className="text-gray-900 text-sm">Nomor Mesin</Text>
                   <Text className="text-gray-600 py-2 font-medium text-sm">{item.noMesin}</Text>
                </View>
              </View>
            </View>
          ))
        ) : (
             <View className="bg-gray-50 p-6 rounded-2xl items-center justify-center mb-4">
                <Text className="text-gray-500">Belum ada item yang discan.</Text>
             </View>
        )}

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
       <View className="flex-row gap-4 mt-auto mb-32">
          <TouchableOpacity 
              onPress={navBack}
              className="flex-1 bg-[#DC2626] py-3 rounded-lg items-center justify-center"
          >
              <Text className="text-white text-sm font-bold">Kembali</Text>
          </TouchableOpacity>
          <TouchableOpacity 
              onPress={navNext}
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
    </View>
  );

    const renderStep4 = () => (
    <View className="flex-1">
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
  
      
        {/* Vehicle Information Card */}
        <View className="bg-white rounded-2xl p-4 mb-4 shadow-sm border border-gray-100">
          {/* <Text className="text-md font-semibold text-gray-700 mb-4">Daftar Konfirmasi</Text> */}
          
          <View className="space-y-3">
            <View className="flex-col justify-start items-left mt-2 border-b border-gray-100">
              <Text className="text-black text-sm">Jumlah Kendaraan</Text>
               <Text className="text-gray-600 py-2 font-medium text-sm">{scannedItems.length}</Text>
            </View>
            
            <View className="flex-col justify-start items-left mt-2 py-2 border-b border-gray-100">
              <Text className="text-black text-sm">No. Purchasing Order</Text>
                <Text className="text-gray-600 font-medium text-sm py-2">Sample Data</Text>
            </View>
            
            <View className="flex-col justify-start items-left mt-2 pt-2">
              <Text className="text-black text-sm">No. Shipment</Text>
                <Text className="text-gray-600 font-medium text-sm py-2">Sample Data</Text>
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
       <View className="flex-row gap-4 mt-auto mb-32">
          <TouchableOpacity 
              onPress={navQuit}
              className="flex-1 bg-[#DC2626] py-3 rounded-lg items-center justify-center"
          >
              <Text className="text-white text-sm font-bold">Batalkan</Text>
          </TouchableOpacity>
          <TouchableOpacity 
              onPress={navEnd}
              className="flex-1"
          >
            <LinearGradient
              colors={['#1E57E2', '#18367F']}
              start={{ x: 0, y: 0 }}
              end={{ x: 0, y: 1 }}
              style={{ borderRadius: 8 }}
              className="py-3 items-center justify-center"
            >
              <Text className="text-white text-sm font-bold">Selesai</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
    </View>
  );

  return (
    <View className="flex-1 bg-white">
      <StatusBar style="light" />
      <LinearGradient
        colors={['#1E57E2', '#18367F']}
        className="pb-5 rounded-b-[20px]"
      >
        <SafeAreaView edges={['top']} className="px-4 pt-5">
           <Text className="text-white text-xl font-bold text-center">
             Form Loading
           </Text>
        </SafeAreaView>
      </LinearGradient>

      {isLoading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#1E57E2" />
          <Text className="text-gray-600 mt-4">Loading...</Text>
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
      
      <ScannerModal 
        visible={scannerVisible}
        onClose={() => setScannerVisible(false)}
        onScan={handleScan}
      />

      <AlertModal
        visible={alertVisible}
        title={alertTitle}
        message={alertMessage}
        type={alertType}
        onClose={() => setAlertVisible(false)}
        buttonText="Mengerti"
      />

       <ConfirmModal
          visible={confirmModalVisible}
          onClose={() => setConfirmModalVisible(false)}
          onConfirm={handleSubmit}
          title="Konfirmasi Pelaporan?"
          message="Apakah Anda yakin ingin menyelesaikan proses ini?"
          confirmText="Ya"
          cancelText="Tidak"
        />
    </View>
    
  );
}
