import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import {
    Image,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    Text,
    TouchableOpacity,
    View
} from 'react-native';

interface FormPhotoStepProps {
  title: string;
  photoUri: string | null;
  onTakePhoto: () => void;
  onBack: () => void;
  onNext: () => void;
  children?: React.ReactNode;
}

export const FormPhotoStep: React.FC<FormPhotoStepProps> = ({
  title,
  photoUri,
  onTakePhoto,
  onBack,
  onNext,
  children
}) => {
  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === "ios" ? "padding" : "height"} 
      style={{ flex: 1 }}
    >
      <ScrollView 
        contentContainerStyle={{ flexGrow: 1 }} 
        showsVerticalScrollIndicator={false}
        className="flex-1 mb-16"
      >
        <Text className="text-lg font-bold text-gray-900 mb-4 text-center">{title}</Text>
        
        <View className="items-center mb-4">
          <View className="w-full aspect-square bg-white border border-gray-300 rounded-lg items-center justify-center mb-4 overflow-hidden">
              {photoUri ? (
                  <Image source={{ uri: photoUri }} className="w-full h-full" resizeMode="cover" />
              ) : (
                  <Ionicons name="close-outline" size={300} color="#000" />
              )}
          </View>
          <TouchableOpacity 
              onPress={onTakePhoto}
              className="w-full bg-[#10B981] h-[40px] rounded-lg items-center justify-center"
          >
              <Text className="text-white font-bold text-[13px]">Ambil Foto</Text>
          </TouchableOpacity>
        </View>

        {children}

        <View className="flex-row gap-4 mt-auto mb-20">
          <TouchableOpacity 
              onPress={onBack}
              className="flex-1 bg-[#DC2626] h-[40px] rounded-lg items-center justify-center"
          >
              <Text className="text-white text-sm font-bold">Kembali</Text>
          </TouchableOpacity>
          <TouchableOpacity 
              onPress={onNext}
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
};
