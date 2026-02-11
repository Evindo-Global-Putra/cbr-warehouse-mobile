
import { AlertModal } from "@/components/AlertModal";
import { ConfirmModal } from "@/components/ConfirmModal";
import { ReportModal } from "@/components/ReportModal";
import { ScannerModal } from "@/components/ScannerModal";
import { SelectionModal } from "@/components/SelectionModal";
import { useKeluarGudangFormOptions } from "@/hooks/useKeluarGudang";
import { FormDataKeluarGudang, KeluarGudangItem, KeluarGudangSubmitData, ScannedItemKeluarGudang, StepKeluarGudang } from "@/lib/types/keluarGudang";
import { submitKeluarGudang } from "@/services/keluarGudang";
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

const parseQRCodeData = (data: string): Partial<ScannedItemKeluarGudang> | null => {
  try {
    const lines = data.split('\n');
    const result: any = {};
    
    lines.forEach(line => {
      const lowerLine = line.toLowerCase();
      if (lowerLine.includes('tipe motor:')) result.tipeMotor = line.substring(line.toLowerCase().indexOf('tipe motor:') + 11).trim();
      if (lowerLine.includes('warna:')) result.warna = line.substring(line.toLowerCase().indexOf('warna:') + 6).trim();
      if (lowerLine.includes('nomor rangka:')) result.noRangka = line.substring(line.toLowerCase().indexOf('nomor rangka:') + 13).trim();
      if (lowerLine.includes('nomor mesin:')) result.noMesin = line.substring(line.toLowerCase().indexOf('nomor mesin:') + 12).trim();
    });

    if (result.tipeMotor && result.warna && result.noRangka && result.noMesin) {
      return result;
    }
    return null;
  } catch {
    return null;
  }
};

export default function KeluarGudangScreen() {
  const [step, setStep] = useState<StepKeluarGudang>(1);
  const [activePicker, setActivePicker] = useState<keyof FormDataKeluarGudang | null>(null);
  const [confirmModalVisible, setConfirmModalVisible] = useState(false);
  const { hasPermission, requestPermission } = useCameraPermission();
  // Data State
  const [formData, setFormData] = useState<FormDataKeluarGudang>({
    alasanPemindahan: "",
    lokasiPindah: "",
    items: [],
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [scannedItems, setScannedItems] = useState<ScannedItemKeluarGudang[]>([]);
  const [currentScannedItem, setCurrentScannedItem] = useState<ScannedItemKeluarGudang | null>(null);
  const [hasScanned, setHasScanned] = useState(false);

  // Scanner State
  const [scannerVisible, setScannerVisible] = useState(false);
  // Fetch form options
  const { data: formOptions, isLoading } = useKeluarGudangFormOptions();
  
  // Report Modal State
  const [reportModalVisible, setReportModalVisible] = useState(false);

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
      case "alasanPemindahan": return formOptions.alasanPemindahan.map((item:{ name: string }) => item.name); // Using name for display/value for now
      case "lokasiPindah": return formOptions.lokasiPindah.map((item:{ name: string }) => item.name);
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
      if (errors[activePicker]) {
        setErrors({ ...errors, [activePicker]: "" });
      }
    }
  };

  const validateStep = (currentStep: StepKeluarGudang): boolean => {
    const newErrors: Record<string, string> = {};
    let isValid = true;

    switch (currentStep) {
      case 1:
        if (!formData.alasanPemindahan?.trim()) { 
            newErrors.alasanPemindahan = "Alasan pemindahan wajib diisi"; 
            isValid = false; 
        }
        if (!formData.lokasiPindah?.trim()) { 
            newErrors.lokasiPindah = "Lokasi pindah wajib diisi"; 
            isValid = false; 
        }
        break;
      case 2:
        if (!hasScanned) {
             showAlert("Warning", "Belum ada barang yang discan.", "warning");
             return false; 
        }
        return true;
      case 3:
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
      // Loop logic: Add item to list and go back to Step 1 (or keep step 2 logic slightly updated)
      // Actually user asked: "jika tombol selanjutnya di klik maka akan mengulang step 1 untuk produk yang ke dua"
      if (currentScannedItem) {
        setScannedItems(prev => [...prev, currentScannedItem]);
        setCurrentScannedItem(null);
        setHasScanned(false);
        setStep(1); // Go back to Step 1
      }
    } else if (step < 3) {
      setStep((prev) => (prev + 1) as StepKeluarGudang);
    } else {
        handleSubmit();
    }
  };

  const handleDone = () => {
      if (step === 2 && currentScannedItem) {
          setScannedItems(prev => [...prev, currentScannedItem]);
          setCurrentScannedItem(null);
          setHasScanned(false);
      }
      setStep(3);
  }

   // Scan Function
  const handleScan = (code: string) => {
    const parsedData = parseQRCodeData(code);
    console.log(parsedData,"parsedData");
    console.log(code,"codeeee");
    if (parsedData) {
        const newItem: ScannedItemKeluarGudang = {
            tipeMotor: parsedData.tipeMotor!,
            warna: parsedData.warna!,
            noRangka: parsedData.noRangka!,
            noMesin: parsedData.noMesin!,
        };
        
        // Add delay to ensure camera is ready to unmount and break worklet stack
        setTimeout(() => {
            setCurrentScannedItem(newItem);
            setHasScanned(true);
            setScannerVisible(false);
        }, 500);
    } else {
        if (scannerVisible) setScannerVisible(false);
        setTimeout(() => {
             // Debug: Show the raw code to parse
             showAlert("Gagal", `QR Code tidak valid.\nRaw: ${code}`, "error");
        }, 500);
    }
  };

  const handleBypassScan = () => {
    const dummyCode = `Tipe Motor: Vario 125\nWarna: Hitam\nNomor Rangka: MH1JM211XJK123456\nNomor Mesin: JM21E-1123456`;
    handleScan(dummyCode);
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
    if (step > 1) setStep((prev) => (prev - 1) as StepKeluarGudang);
    else {
      router.back();
    }
  };

  const handleConfirmProceed = () => {
    setConfirmModalVisible(true);
    // handleSubmit();
  };

  const handleSubmit = async () => {
      try {
        // Transform scannedItems to match the API structure
        const keluarGudangItem: KeluarGudangItem = {
            alasanPemindahan: formData.alasanPemindahan,
            lokasiPindah: formData.lokasiPindah,
            items: scannedItems.map(item => ({
                tipeMotor: item.tipeMotor,
                warna: item.warna,
                noRangka: item.noRangka,
                noMesin: item.noMesin
            }))
        };

        const submitData: KeluarGudangSubmitData = {
            data: {
                items: [keluarGudangItem]
            }
        };
        await submitKeluarGudang(submitData);
        Alert.alert("Success", "Form Berhasil Dikirim", [
            { text: "Selesai", onPress: () => router.replace("/(tabs)/form") }
        ]);
      } catch {
        showAlert("Error", "Gagal menyimpan data", "error");
      }
  };

  const handleReportSubmit = (title: string, description: string) => {
      console.log("Report submitted:", title, description);
      // Here you would typically send this to an API
  };

  const renderSelectionInput = (
    label: string,
    key: Exclude<keyof FormDataKeluarGudang, "items">,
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
          style={{ flex: 1, paddingBottom: 60 }}
        >
          <ScrollView 
            contentContainerStyle={{ flexGrow: 1}} 
            showsVerticalScrollIndicator={false}
            className="flex-1 mb-12"
          >
    <View className="flex-1">

      
      {/* {renderSelectionInput("Alasan Pemindahan", "alasanPemindahan")} */}
       <Text className="text-gray-700 text-sm font-medium mb-2">Alasan Pemindahan <Text className="text-red-500">*</Text></Text>
      <TextInput
        className={`border ${errors.alasanPemindahan ? "border-red-500" : "border-gray-300"} rounded-lg p-3 bg-white text-gray-900`}
        placeholder="Alasan Pemindahan"
        value={formData.alasanPemindahan}
        onChangeText={(text) => {
            setFormData({...formData, alasanPemindahan: text.toUpperCase()});
            if(errors.alasanPemindahan) setErrors({...errors, alasanPemindahan: ""});
        }}
      />
      {errors.alasanPemindahan && <Text className="text-red-500 text-xs mt-1 mb-2">{errors.alasanPemindahan}</Text>}
      <View className="mt-4">
        {renderSelectionInput("Lokasi Pindah Kendaraan", "lokasiPindah")}
        </View>
      <View className="flex-row gap-4 mt-auto">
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
        
      <View className="flex-row justify-end w-full mt-2">
      {(hasScanned) && (
          <TouchableOpacity
            onPress={handleDone}
            className={`w-full py-3 rounded-xl items-center mb-4 bg-[#10B981]`}
          >
              <Text className="w-full text-center text-white text-sm font-semibold">Selesai</Text>
          </TouchableOpacity>
      )}
      </View>

      <TouchableOpacity 
          onPress={onStartScan}
          className={`w-full py-3 rounded-xl items-center mb-4 ${hasScanned ? "bg-gray-100" : "bg-[#10B981]"}`}
      >
          <Text className={`font-bold ${hasScanned ? "text-gray-900 text-[13px]" : "text-white text-[13px]"}`}>
            {hasScanned ? "Scan Ulang" : "Mulai Scan"}
          </Text>
      </TouchableOpacity>

     

      {!hasScanned && (
        <TouchableOpacity 
            onPress={handleBypassScan}
            className="w-full py-4 rounded-xl items-center mb-4 bg-gray-200"
        >
            <Text className="font-bold text-gray-900">Bypass Scan (Dummy)</Text>
        </TouchableOpacity>
      )}

      {/* <Text className="text-gray-500 mb-8">Total Scanned: {scannedItems.length} items</Text> */}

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

  const renderStep3 = () => {
    // Aggregate items for display
    // Aggregate items for display based on Tipe + Warna for better grouping
    const aggregatedItems = scannedItems.reduce((acc, item) => {
        const key = `${item.tipeMotor} - ${item.warna}`;
        acc[key] = (acc[key] || 0) + 1;
        return acc;
    }, {} as Record<string, number>);

    return (
        <View className="flex-1">

          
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
                      <Text className="text-gray-700">{type}</Text>
                      <Text className="text-gray-900 font-bold">{count}</Text>
                  </View>
              ))}
              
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

          <View className="flex-row gap-4 mt-auto mb-20">
              <TouchableOpacity 
                  onPress={() => setReportModalVisible(true)}
                  className="flex-1 bg-[#DC2626] py-3 rounded-lg items-center justify-center"
              >
                  <Text className="text-white text-sm font-bold">Laporkan Masalah</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                  onPress={handleConfirmProceed}
                  className="flex-1"
              >
                <LinearGradient
                  colors={['#1E57E2', '#18367F']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 0, y: 1 }}
                  style={{ borderRadius: 8 }}
                  className="py-3 items-center justify-center"
                >
                  <Text className="text-white text-sm font-bold">Konfirmasi</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
        </View>
    );
  };

  return (
    <View className="flex-1 bg-white">
      <StatusBar style="light" />
      <LinearGradient
        colors={['#1E57E2', '#18367F']}
        className="pb-5 rounded-b-[20px]"
      >
        <SafeAreaView edges={['top']} className="px-4 pt-5">
          <View className="relative">
             <Text className="text-white text-xl font-bold text-center">
                {step === 3 ? "Konfirmasi Pemindahan Unit" : "Form Keluar Gudang"}
             </Text>
             {/* <TouchableOpacity 
                onPress={() => setReportModalVisible(true)}
                className="absolute right-0 top-0"
             >
                 <Ionicons name="alert-circle-outline" size={24} color="white" />
             </TouchableOpacity> */}
          </View>
        </SafeAreaView>
      </LinearGradient>
      {isLoading ? (
        <View className="flex-1 items-center justify-center bg-gray-50">
           <ActivityIndicator size="large" color="#1E57E2" />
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
        buttonText="Mengerti"
      />

      <ScannerModal 
        visible={scannerVisible}
        onClose={() => setScannerVisible(false)}
        onScan={handleScan}
      />

      <ReportModal
        visible={reportModalVisible}
        onClose={() => setReportModalVisible(false)}
        onSubmit={handleReportSubmit}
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

