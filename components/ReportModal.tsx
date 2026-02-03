import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { AlertModal } from './AlertModal';

interface ReportModalProps {
  visible: boolean;
  onClose: () => void;
  onSubmit: (title: string, description: string) => void;
}

export const ReportModal: React.FC<ReportModalProps> = ({ visible, onClose, onSubmit }) => {
  const [step, setStep] = useState<'form' | 'success'>('form');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

  const [alertVisible, setAlertVisible] = useState(false);
  const [alertTitle, setAlertTitle] = useState("");
  const [alertMessage, setAlertMessage] = useState("");
  const [alertType, setAlertType] = useState<"success" | "error" | "warning" | "info">("info");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const showAlert = (title: string, message: string, type: "success" | "error" | "warning" | "info" = "info") => {
    setAlertTitle(title);
    setAlertMessage(message);
    setAlertType(type);
    setAlertVisible(true);
  };

  const handleClose = () => {
    setStep('form');
    setTitle('');
    setDescription('');
    setAlertVisible(false);
    onClose();
    router.replace("/(tabs)/form")
  };

  const handleSubmit = () => {
    const newErrors: Record<string, string> = {};
    let isValid = true;

    if (!title.trim()) {
      newErrors.title = "Judul Laporan wajib diisi";
      isValid = false;
    }

    if (!description.trim()) {
      newErrors.description = "Deskripsi Permasalahan wajib diisi";
      isValid = false;
    }

    setErrors(newErrors);

    if(!isValid) {
        showAlert("Error", "Harap isi semua kolom yang wajib diisi", "warning");
        return;
    }

    if (isValid) {
        onSubmit(title, description);
        setStep('success');
    }
  };

  return (
    <Modal
      animationType="fade"
      transparent={true}
      visible={visible}
      onRequestClose={handleClose}
    >
      <KeyboardAvoidingView 
        behavior={Platform.OS === "ios" ? "padding" : "height"} 
        style={{ flex: 1, paddingTop: 50 }}
      >
        <View className="flex-1 justify-center items-center px-6 ">
          <View className="bg-white w-full rounded-3xl p-6 shadow-xl border border-red-500 h-auto overflow-hidden">
            <AlertModal
              visible={alertVisible}
              title={alertTitle}
              message={alertMessage}
              type={alertType}
              onClose={() => setAlertVisible(false)}
              buttonText="Mengerti"
            />
            
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ flexGrow: 1 }}>
              {step === 'form' ? (
                <>
                  <View className="flex-row justify-between items-center mb-6">
                    <Text className="text-xl font-bold text-gray-900">Laporan Masalah</Text>
                  </View>

                  <View className="mb-4">
                    <Text className="text-gray-700 text-sm font-medium mb-2">Judul Laporan <Text className="text-red-500">*</Text></Text>
                    <TextInput
                      className={`border ${errors.title ? "border-red-500" : "border-gray-300"} rounded-lg p-3 bg-white text-gray-900`}
                      placeholder="Masukan Judul"
                      value={title}
                      onChangeText={(text) => {
                        setTitle(text);
                        if(errors.title) setErrors({...errors, title: ""});
                      }}
                    />
                     {errors.title && <Text className="text-red-500 text-xs mt-1 mb-2">{errors.title}</Text>}
                  </View>
                 

                  <View className="mb-6">
                    <Text className="text-gray-700 text-sm font-medium mb-2">Deskripsi Permasalahan <Text className="text-red-500">*</Text></Text>
                    <TextInput
                      className={`border ${errors.description ? "border-red-500" : "border-gray-300"} rounded-lg p-3 bg-white text-gray-900`}
                      placeholder="Masukan Deskripsi Permasalahan"
                      value={description}
                      onChangeText={(text) => {
                        setDescription(text);
                        if(errors.description) setErrors({...errors, description: ""});
                      }}
                      multiline
                      style={{ minHeight: 80, textAlignVertical: 'top' }}
                    />
                     {errors.description && <Text className="text-red-500 text-xs mt-1 mb-2">{errors.description}</Text>}
                  </View>
                 

                  <View className="flex-row gap-4 mt-auto">
                    <TouchableOpacity 
                      onPress={handleClose}
                      className="flex-1 bg-[#DC2626] py-3 rounded-lg items-center justify-center"
                    >
                      <Text className="text-white text-sm font-bold">Batal</Text>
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
                        <Text className="text-white text-sm font-bold">Kirim</Text>
                      </LinearGradient>
                    </TouchableOpacity>
                  </View>
                </>
              ) : (
                // <View className="items-center py-6">
                //   <View className="w-16 h-16 bg-green-100 rounded-full items-center justify-center mb-4">
                //     <Ionicons name="checkmark" size={32} color="#10B981" />
                //   </View>
                //   <Text className="text-lg font-bold text-gray-900 mb-6 text-center">
                //     Masalah telah dilaporkan
                //   </Text>
                  
                //   <TouchableOpacity
                //     onPress={handleClose}
                //     className="w-full py-3 rounded-xl border border-[#10B981]"
                //   >
                //     <Text className="text-black font-bold text-center">Selesai</Text>
                //   </TouchableOpacity>
                // </View>
                <></>
              )}
            </ScrollView>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};
