import { AlertModal } from "@/components/AlertModal";
import { CameraModal } from "@/components/CameraModal";
import { ConfirmModal } from "@/components/ConfirmModal";
import { FormPhotoStep } from "@/components/FormPhotoStep";
import { ReportModal } from "@/components/ReportModal";
import { SelectionModal } from "@/components/SelectionModal";
import { useEntryGudangFormOptions } from "@/hooks/useEntryGudang";
import { EntryGudangItem, submitEntryGudang } from "@/services/entryGudang";
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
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
import QRCode from 'react-native-qrcode-svg';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useCameraPermission } from 'react-native-vision-camera';

type Step = 1 | 2 | 3 | 4 | 5 | 6 | 7;

interface FormData {
  id:string;
  suratJalan: string;
  noKendaraan: string;
  frontPhoto: string | null;
  tipeMotor: string;
  warna: string;
  framePhoto: string | null;
  noRangka: string;
  enginePhoto: string | null;
  noMesin: string;
  barcodePhoto: string | null;
  printer: string;
}

export default function EntryGudangScreen() {
  const [step, setStep] = useState<Step>(1);
  const [hasPrinted, setHasPrinted] = useState(false);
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
    id:"",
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

  const [errors, setErrors] = useState<Record<string, string>>({});

  // Accumulated entries state
  const [accumulatedEntries, setAccumulatedEntries] = useState<EntryGudangItem[]>([]);
  
  // Confirmation modal state (for "Konfirmasi" button on step 6)
  const [confirmModalVisible, setConfirmModalVisible] = useState(false);

  // Report modal state (for "Laporkan" button on step 6)
  const [reportModalVisible, setReportModalVisible] = useState(false);

  // Form options are loaded but fields remain empty until user selects

  const getModalOptions = () => {
    if (!formOptions) return [];
    
    switch (activePicker) {
      // case "suratJalan": return formOptions.suratJalan.map(item => item.code);
      // case "tipeMotor": return formOptions.tipeMotor.map(item => item.name);
      // case "warna": return formOptions.warna.map(item => item.name);
      case "printer": return formOptions.printer.map(item => item.name);
      default: return [];
    }
  };

  const getModalTitle = () => {
    switch (activePicker) {
      // case "suratJalan": return "Pilih Surat Jalan";
      // case "tipeMotor": return "Pilih Tipe Motor";
      // case "warna": return "Pilih Warna";
      case "printer": return "Pilih Printer";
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

  const handleCapture = (uri: string) => {
    if (activePhotoField) {
      setFormData(prev => ({ ...prev, [activePhotoField]: uri }));
    }
  };


  const handlePrint = () => {
    if(!formData.printer){
      showAlert("Kesalahan", "Mohon pilih printer terlebih dahulu", "error");
      return;
    } else {
      setHasPrinted(true);
      Alert.alert("Print", `Printing Qr Code`);
    }
    
  }
  // const pickImage = async (field: keyof FormData) => {
  //   Alert.alert("Pilih Foto", "Pilih Sumber Foto", [
  //     {
  //       text: "Kamera",
  //       onPress: async () => {
  //            // Check/Request Vision Camera Permission
  //            if (!hasPermission) {
  //              const granted = await requestPermission();
  //              if (!granted) {
  //                Alert.alert('Permission needed', 'Camera permission is required.');
  //                return;
  //              }
  //            }
  //            setActivePhotoField(field);
  //            setCameraVisible(true);
  //       }
  //     },
  //     {
  //       text: "Galeri",
  //       onPress: async () => {
  //            const result = await ImagePicker.launchImageLibraryAsync({
  //               mediaTypes: ImagePicker.MediaTypeOptions.Images,
  //               allowsEditing: true,
  //               aspect: [4, 3],
  //               quality: 0.5,
  //           });
  //           if (!result.canceled) {
  //               setFormData(prev => ({ ...prev, [field]: result.assets[0].uri }));
  //           }
  //       }
  //     },
  //     { text: "Batal", style: "cancel" }
  //   ]);
  // };

    const pickImage = async (field: keyof FormData) => {
       if (!hasPermission) {
          const granted = await requestPermission();
          if (!granted) {
            Alert.alert('Izin Kamera Diperlukan', 'Izin Kamera Diperlukan');
            return;
          }
        }
        setActivePhotoField(field);
        setCameraVisible(true);
  };

  const validateStep = (currentStep: Step): boolean => {
    const newErrors: Record<string, string> = {};
    let isValid = true;

    switch (currentStep) {
      case 1:
        if (!formData.suratJalan?.trim()) { 
            newErrors.suratJalan = "Surat jalan wajib diisi"; 
            isValid = false; 
        }
        if (!formData.noKendaraan?.trim()) { 
            newErrors.noKendaraan = "Nomor kendaraan pengirim wajib diisi"; 
            isValid = false; 
        }
        break;
      case 2:
        if (!formData.frontPhoto) { 
            newErrors.frontPhoto = "Foto tampak depan wajib diisi"; 
            isValid = false; 
        }
        if (!formData.tipeMotor?.trim()) { 
            newErrors.tipeMotor = "Tipe motor wajib diisi"; 
            isValid = false; 
        }
        if (!formData.warna?.trim()) { 
            newErrors.warna = "Warna wajib diisi"; 
            isValid = false; 
        }
        break;
      case 3:
        if (!formData.framePhoto) { 
            newErrors.framePhoto = "Foto rangka wajib diisi"; 
            isValid = false; 
        }
        if (!formData.noRangka?.trim()) { 
            newErrors.noRangka = "Nomor rangka wajib diisi"; 
            isValid = false; 
        }
        break;
      case 4:
        if (!formData.enginePhoto) { 
            newErrors.enginePhoto = "Foto mesin wajib diisi"; 
            isValid = false; 
        }
        if (!formData.noMesin?.trim()) { 
            newErrors.noMesin = "Nomor mesin wajib diisi"; 
            isValid = false; 
        }
        break;
      case 5:
        return true;
      case 6:
        if (!formData.printer) { 
            newErrors.printer = "Printer wajib dipilih"; 
            isValid = false; 
        }
        break;
    }

    setErrors(newErrors);
    if (!isValid) {
      showAlert("Kesalahan", "Harap lengkapi semua kolom yang wajib diisi", "warning");
    }
    return isValid;
  };

  const navNext = () => {
    if (!validateStep(step)) return;

    if (step < 7) setStep((prev) => (prev + 1) as Step);
    else if (step === 7) {
      // Step 7: Submit all accumulated entries
      handleFinalSubmit();
    }
  };

  // Handle "Selesai" button - Save current entry and reset to step 1
  const handleDone = () => {
    if (!validateStep(6)) return;

    // Create entry item from current form data
    const newEntry: EntryGudangItem = {
      suratJalan: formData.suratJalan,
      noKendaraan: formData.noKendaraan,
      frontPhoto: formData.frontPhoto,
      tipeMotor: formData.tipeMotor,
      warna: formData.warna,
      framePhoto: formData.framePhoto,
      noRangka: formData.noRangka,
      enginePhoto: formData.enginePhoto,
      noMesin: formData.noMesin,
      barcodePhoto: formData.barcodePhoto,
      printer: formData.printer,
    };

    // Add to accumulated entries
    setAccumulatedEntries(prev => [...prev, newEntry]);

    // Reset form data (keep suratJalan)
    setFormData({
      suratJalan: formData.suratJalan, // Keep the same surat jalan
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
      id:"",
    });

    // Reset printed state for next entry
    setHasPrinted(false);

    // Show success message
    showAlert("Sukses", `Data Motor berhasil disimpan. Total: ${accumulatedEntries.length + 1} unit`, "success");

    // Go back to step 1 for next entry
    setStep(1);
  };

  // Handle "Konfirmasi" button on step 6 - Show confirmation modal
  const handleConfirm = () => {
    setConfirmModalVisible(true);
  };

  // Handle confirmation modal "Kali Nanti" button - Go to step 7
  const handleConfirmProceed = () => {
    setConfirmModalVisible(false);
    
    // If there's current form data, save it first
    if (formData.noKendaraan && formData.tipeMotor) {
      const newEntry: EntryGudangItem = {
        suratJalan: formData.suratJalan,
        noKendaraan: formData.noKendaraan,
        frontPhoto: formData.frontPhoto,
        tipeMotor: formData.tipeMotor,
        warna: formData.warna,
        framePhoto: formData.framePhoto,
        noRangka: formData.noRangka,
        enginePhoto: formData.enginePhoto,
        noMesin: formData.noMesin,
        barcodePhoto: formData.barcodePhoto,
        printer: formData.printer,
      };
      setAccumulatedEntries(prev => [...prev, newEntry]);
    }
    
    setStep(7);
  };

  // Handle final submission of all accumulated entries
  const handleFinalSubmit = async () => {
    try {
      await submitEntryGudang({
        data: {items: accumulatedEntries},
      });
     
      showAlert("Sukses", "Semua data berhasil disimpan", "success");
      
      // Navigate back after a short delay
      setTimeout(() => {
        router.replace("/(tabs)/form");
      }, 1500);
    } catch (error) {
      showAlert("Kesalahan", "Gagal menyimpan data", "error");
      console.error("Error submitting form:", error);
    }

     console.log("cekkk data", accumulatedEntries);
  };

  const noticeInfo = () => {
    let seconds = 5;
    showAlert("Info", `Data berhasil dikirim. Silahkan menunggu proses laporan. Halaman akan di refresh dalam ${seconds} detik`, "success");
    
    const interval = setInterval(() => {
        seconds -= 1;
        if (seconds > 0) {
            setAlertMessage(`Data berhasil dikirim. Silahkan menunggu proses laporan. Halaman akan di refresh dalam ${seconds} detik`);
        } else {
            clearInterval(interval);
            router.replace("/(tabs)/form");
        }
    }, 1000);
  };

  const noticeReport = () => {
    setReportModalVisible(true);
  };

  const navBack = () => {
    if (step > 1) setStep((prev) => (prev - 1) as Step);
    else {
      // Navigate back and refresh
      router.back();
      // router.push("/(tabs)/form");
    }
  };

  const navQuit = () => {
    router.replace("/(tabs)/form");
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
        {/* {renderSelectionInput("Surat Jalan", "suratJalan")} */}
          <Text className="text-gray-700 text-sm font-medium mb-2">Surat Jalan <Text className="text-red-500">*</Text></Text>
          <TextInput
            className={`border ${errors.suratJalan ? "border-red-500" : "border-gray-300"} rounded-lg p-3 bg-white text-gray-900`}
            placeholder="Surat Jalan"
            value={formData.suratJalan}
            onChangeText={(text) => {
                setFormData({...formData, suratJalan: text.toUpperCase()});
                if(errors.suratJalan) setErrors({...errors, suratJalan: ""});
            }}
          />
          {errors.suratJalan && <Text className="text-red-500 text-xs mt-1">{errors.suratJalan}</Text>}

        <View className="mb-6">
          <Text className="text-gray-700 text-sm font-medium mb-2 mt-4">Nomor Kendaraan Pengirim <Text className="text-red-500">*</Text></Text>
          <TextInput
            className={`border ${errors.noKendaraan ? "border-red-500" : "border-gray-300"} rounded-lg p-3 bg-white text-gray-900`}
            placeholder="D XXXX YY"
            value={formData.noKendaraan}
            onChangeText={(text) => {
                setFormData({...formData, noKendaraan: text.toUpperCase()});
                if(errors.noKendaraan) setErrors({...errors, noKendaraan: ""});
            }}
          />
          {errors.noKendaraan && <Text className="text-red-500 text-xs mt-1">{errors.noKendaraan}</Text>}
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

        
      </ScrollView>
    </KeyboardAvoidingView>
  );

  // const renderPhotoStep removed in favor of FormPhotoStep component

  const renderStep2 = () => (
    <FormPhotoStep
      title="Tampak Depan"
      photoUri={formData.frontPhoto}
      onTakePhoto={() => pickImage("frontPhoto")}
      onBack={navBack}
      onNext={navNext}
    >
      <View className="mb-4">
        <Text className="text-gray-700 text-sm font-medium mb-2">Tipe Motor <Text className="text-red-500">*</Text></Text>
        <TextInput
          className={`border ${errors.tipeMotor ? "border-red-500" : "border-gray-300"} rounded-lg p-3 bg-white text-gray-900`}
          placeholder="D XXXX YY"
          value={formData.tipeMotor}
          onChangeText={(text) => {
              setFormData({...formData, tipeMotor: text.toUpperCase()});
              if(errors.tipeMotor) setErrors({...errors, tipeMotor: ""});
          }}
        />
        {errors.tipeMotor && <Text className="text-red-500 text-xs mt-1">{errors.tipeMotor}</Text>}

         <Text className="text-gray-700 text-sm font-medium mb-2 mt-4">Warna <Text className="text-red-500">*</Text></Text>
        <TextInput
          className={`border ${errors.warna ? "border-red-500" : "border-gray-300"} rounded-lg p-3 bg-white text-gray-900`}
          placeholder="D XXXX YY"
          value={formData.warna}
          onChangeText={(text) => {
              setFormData({...formData, warna: text.toUpperCase()});
              if(errors.warna) setErrors({...errors, warna: ""});
          }}
        />
        {errors.warna && <Text className="text-red-500 text-xs mt-1">{errors.warna}</Text>}
      </View>
    </FormPhotoStep>
  );

  const renderStep3 = () => (
    <FormPhotoStep
      title="No Rangka"
      photoUri={formData.framePhoto}
      onTakePhoto={() => pickImage("framePhoto")}
      onBack={navBack}
      onNext={navNext}
    >
      <View className="mb-4">
        <Text className="text-gray-700 text-sm font-medium mb-2">Nomor Rangka <Text className="text-red-500">*</Text></Text>
        <TextInput
          className={`border ${errors.noRangka ? "border-red-500" : "border-gray-300"} rounded-lg p-3 bg-white text-gray-900`}
          value={formData.noRangka}
          onChangeText={(text) => {
              setFormData({...formData, noRangka: text.toUpperCase()});
              if(errors.noRangka) setErrors({...errors, noRangka: ""});
          }}
        />
        {errors.noRangka && <Text className="text-red-500 text-xs mt-1">{errors.noRangka}</Text>}
      </View>
    </FormPhotoStep>
  );

  const renderStep4 = () => (
    <FormPhotoStep
      title="No Mesin"
      photoUri={formData.enginePhoto}
      onTakePhoto={() => pickImage("enginePhoto")}
      onBack={navBack}
      onNext={navNext}
    >
      <View className="mb-4">
        <Text className="text-gray-700 text-sm font-medium mb-2">Nomor Mesin <Text className="text-red-500">*</Text></Text>
        <TextInput
            className={`border ${errors.noMesin ? "border-red-500" : "border-gray-300"} rounded-lg p-3 bg-white text-gray-900`}
            value={formData.noMesin}
            onChangeText={(text) => {
                setFormData({...formData, noMesin: text.toUpperCase()});
                if(errors.noMesin) setErrors({...errors, noMesin: ""});
            }}
        />
        {errors.noMesin && <Text className="text-red-500 text-xs mt-1">{errors.noMesin}</Text>}
      </View>
    </FormPhotoStep>
  );

  const renderStep5 = () => (
    <View className="flex-1">
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>


        {/* <View className="bg-white rounded-2xl p-4 mb-4 shadow-sm border border-gray-100">
          <Text className="text-sm font-semibold text-gray-700 mb-3">Detail Kendaraan</Text>
          <Image 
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
        </View> */}

        {/* Vehicle Information Card */}
        <View className="bg-white rounded-2xl p-4 mb-4 shadow-sm border border-gray-100">
          <Text className="text-sm font-semibold text-gray-700 mb-4">Informasi Kendaraan</Text>
          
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
              <Text className="text-gray-600 text-sm">Nomor Rangka</Text>
              <Text className="text-gray-900 font-medium text-sm">{formData.noRangka || "-"}</Text>
            </View>
            
            <View className="flex-row justify-between items-center py-2 border-b border-gray-100">
              <Text className="text-gray-600 text-sm">Nomor Mesin</Text>
              <Text className="text-gray-900 font-medium text-sm">{formData.noMesin || "-"}</Text>
            </View>
          </View>
        </View>

        {/* Delivery Information Card */}
        <View className="bg-white rounded-2xl p-4 mb-4 shadow-sm border border-gray-100">
          <Text className="text-sm font-semibold text-gray-700 mb-4">Informasi Pengiriman</Text>
          
          <View className="space-y-3">
            <View className="flex-row justify-between items-center py-2 border-b border-gray-100">
              <Text className="text-gray-600 text-sm">Surat Jalan</Text>
              <Text className="text-gray-900 font-medium text-sm">{formData.suratJalan}</Text>
            </View>
            
            <View className="flex-row justify-between items-center py-2">
              <Text className="text-gray-600 text-sm">Nomor Kendaraan Pengirim</Text>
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
      <View className="bg-white pt-4 pb-16 px-0 border-t border-gray-100">
        <TouchableOpacity 
          onPress={navNext}
          className="w-full bg-blue-600 py-3 rounded-xl items-center shadow-sm"
        >
          <Text className="text-white font-bold text-base">Konfirmasi</Text>
        </TouchableOpacity>

         <TouchableOpacity 
          onPress={navBack}
          className="w-full bg-red-600 py-3 rounded-xl mt-4 items-center shadow-sm"
        >
          <Text className="text-white font-bold text-base">Kembali</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderStep6 = () => (
    <View className="flex-1">
      {/* Header with Konfirmasi button */}
      <View className="flex-row justify-end mb-4">

         <TouchableOpacity 
            onPress={handleConfirm}
            disabled={!hasPrinted}
            className={!hasPrinted ? "opacity-50" : ""}
        >
          <LinearGradient
            colors={['#1E57E2', '#18367F']}
            start={{ x: 0, y: 0 }}
            end={{ x: 0, y: 1 }}
            style={{ borderRadius: 8 }}
            className="px-4 py-3 items-center justify-center"
          >
            <Text className="text-white font-bold text-[13px]">Konfirmasi & Selesai</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
      
      <View className="w-full aspect-square bg-white border border-gray-300 rounded-lg items-center justify-center mb-4 overflow-hidden">
        <QRCode
          value={`Tipe Motor: ${formData.tipeMotor}\nWarna: ${formData.warna}\nNomor Rangka: ${formData.noRangka}\nNomor Mesin: ${formData.noMesin}`}
          size={200}
        />
      </View>

      <TouchableOpacity 
        className="w-full bg-[#10B981] py-3 rounded-lg items-center mb-6"
        onPress={handlePrint}
      >
        <Text className="text-white font-bold text-[13px]">Cetak QR Code</Text>
      </TouchableOpacity>

      {renderSelectionInput("Printer", "printer")}

       <View className="flex-row gap-4 mt-auto mb-16">
        <TouchableOpacity 
            onPress={navBack}
            className="flex-1 bg-[#DC2626] py-3 rounded-lg items-center justify-center"
        >
            <Text className="text-white text-sm font-bold">Sebelumnya</Text>
        </TouchableOpacity>
        <TouchableOpacity 
            onPress={handleDone}
            disabled={!hasPrinted}
            className={`flex-1 ${!hasPrinted ? "opacity-50" : ""}`}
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

  const renderStep7 = () => {
    // Group accumulated entries by type and color
    const groupedEntries = accumulatedEntries.reduce((acc, item) => {
      const key = `${item.tipeMotor} - ${item.warna}`;
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return (
      <View className="flex-1">
        <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
          {/* Header */}


          {/* Surat Jalan Info */}
          <View className="bg-white rounded-2xl p-4 mb-4 shadow-sm border border-gray-100">
            <Text className="text-sm font-semibold text-gray-700 mb-3">Nomor Surat Jalan</Text>
            <View className="flex-row flex-wrap gap-2">
              {Array.from(new Set(accumulatedEntries.map(e => e.suratJalan))).map((sj, i) => (
                <View key={i} className="bg-blue-50 px-3 py-1.5 rounded-lg border border-blue-100">
                  <Text className="text-blue-700 font-bold">{sj}</Text>
                </View>
              ))}
              {accumulatedEntries.length === 0 && (
                <Text className="text-lg font-bold text-gray-900">{formData.suratJalan}</Text>
              )}
            </View>
          </View>

          {/* Total Entries */}
          <View className="bg-white rounded-2xl p-4 mb-4 shadow-sm border border-gray-100">
             <Text className="text-sm font-semibold text-gray-700 mb-4">Daftar Kendaraan ({accumulatedEntries.length} Unit)</Text>
             
             {accumulatedEntries.map((item, index) => (
                <View key={index} className="mb-4 border-b border-gray-100 pb-4 last:border-0 last:pb-0">
                    <View className="flex-row justify-between mb-2">
                        <Text className="font-bold text-gray-900">{index + 1}. {item.tipeMotor}</Text>
                        <Text className="text-gray-900 font-semibold text-xs">{item.warna}</Text>
                    </View>
                    
                    <View className="space-y-1 pb-4">
                        <View className="flex-row">
                            <Text className="text-gray-500 font-semibold text-xs w-28 pb-2">Nomor Rangka</Text>
                            <Text className="text-gray-900 text-xs font-medium">: {item.noRangka}</Text>
                        </View>
                        <View className="flex-row">
                             <Text className="text-gray-500 font-semibold text-xs w-28 pb-2">Nomor Mesin</Text>
                            <Text className="text-gray-900 text-xs font-medium">: {item.noMesin}</Text>
                        </View>
                        <View className="flex-row">
                             <Text className="text-gray-500 font-semibold text-xs w-28 pb-2">Nomor Kendaraan</Text>
                            <Text className="text-gray-900 text-xs font-medium">: {item.noKendaraan}</Text>
                        </View>
                    </View>
                    {/* {item.frontPhoto && (
                      <View className="mt-2">
                        <Image source={{ uri: item.frontPhoto }} className="w-16 h-16 rounded-md" />
                      </View>
                    )} */}
                </View>
             ))}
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

        {/* Fixed Bottom Buttons */}
        <View className="bg-white pt-4 pb-16 px-0 border-t border-gray-100">

          <TouchableOpacity 
          onPress={handleFinalSubmit}
          className="w-full bg-blue-600 py-3 rounded-xl items-center shadow-sm"
          >
          <Text className="text-white font-bold text-sm">Konfirmasi</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            onPress={noticeReport}
            className="w-full bg-[#F59E0B] border border-gray-300 py-3 rounded-xl items-center shadow-sm mt-3"
          >
            <Text className="text-white font-bold text-sm">Laporkan Masalah</Text>
          </TouchableOpacity>

           <TouchableOpacity 
            onPress={navQuit}
            className="w-full bg-[#DC2626] border border-gray-300 py-3 rounded-xl items-center shadow-sm mt-3"
          >
            <Text className="text-white font-bold text-sm">Batalkan</Text>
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
          <Text className="text-white text-xl font-bold text-center">
            {step === 5 ? "Konfirmasi Ringkasan" : step === 7 ? "Konfirmasi" : "Form Masuk Gudang"}
          </Text>
        </SafeAreaView>
      </LinearGradient>
      {isLoading ? (
         <View className="flex-1 items-center justify-center bg-gray-50">
       <Text className="text-sm text-gray-900 mb-2 font-bold">Loading...</Text>
        <ActivityIndicator size="large" color="#1E57E2" />
      </View>
      ) : (
        <View className="flex-1 px-6 pt-4">
          {step === 1 && renderStep1()}
          {step === 2 && renderStep2()}
          {step === 3 && renderStep3()}
          {step === 4 && renderStep4()}
          {step === 5 && renderStep5()}
          {step === 6 && renderStep6()}
          {step === 7 && renderStep7()}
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

      <ConfirmModal
        visible={confirmModalVisible}
        onClose={() => setConfirmModalVisible(false)}
        onConfirm={handleConfirmProceed}
        title="Konfirmasi Pelaporan?"
        message="Apakah Anda yakin ingin menyelesaikan proses ini?"
        confirmText="Ya"
        cancelText="Tidak"
      />

      <ReportModal
        visible={reportModalVisible}
        onClose={() => setReportModalVisible(false)}
        onSubmit={noticeInfo}
      />

    </View>
    
  );
}
