import { Ionicons } from '@expo/vector-icons';
import React, { useCallback, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Camera, useCameraDevice, useCameraFormat } from 'react-native-vision-camera';

interface CameraModalProps {
  visible: boolean;
  onClose: () => void;
  onCapture: (uri: string) => void;
}

export function CameraModal({ visible, onClose, onCapture }: CameraModalProps) {
  const camera = useRef<Camera>(null);
  const [isBackCamera, setIsBackCamera] = useState(true);
  const device = useCameraDevice(isBackCamera ? 'back' : 'front');
  const [isRecording, setIsRecording] = useState(false);

  // Optimize for photo capture
  const format = useCameraFormat(device, [
    { photoResolution: 'max' },
  ]);

  const takePhoto = useCallback(async () => {
    if (camera.current && device) {
      try {
        const photo = await camera.current.takePhoto({
            flash: 'off'
        });
        // Vision Camera returns file:// path usually, or just path. 
        // We need to prepend file:// if it's missing for Image component to work on some platforms
        const resultPath = `file://${photo.path}`;
        onCapture(resultPath);
        onClose();
      } catch (error) {
        console.error('Failed to take photo:', error);
        Alert.alert('Error', 'Failed to take photo');
      }
    }
  }, [device, onCapture, onClose]);

  const toggleCamera = useCallback(() => {
    setIsBackCamera((prev) => !prev);
  }, []);

  if (!device) {
    return (
        <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
            <View className="flex-1 bg-black items-center justify-center">
                <Text className="text-white">Loading Camera...</Text>
                <ActivityIndicator color="white" size="large" />
                <TouchableOpacity onPress={onClose} className="mt-4">
                    <Text className="text-white text-lg">Close</Text>
                </TouchableOpacity>
            </View>
        </Modal>
    );
  }

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View className="flex-1 bg-black">
        <Camera
          ref={camera}
          style={StyleSheet.absoluteFill}
          device={device}
          isActive={visible}
          photo={true}
          format={format}
        />

        {/* Overlay UI */}
        <View className="absolute top-10 left-4 right-4 flex-row justify-between items-center z-10">
           <TouchableOpacity onPress={onClose} className="p-2 bg-black/50 rounded-full">
             <Ionicons name="close" size={28} color="white" />
           </TouchableOpacity>
        </View>

        <View className="w-full absolute bottom-20 left-7 right-0 flex-row justify-center items-center">
          {/* <TouchableOpacity onPress={toggleCamera} className="p-3 bg-white/20 rounded-full">
            <Ionicons name="camera-reverse" size={32} color="white" />
          </TouchableOpacity> */}

          <TouchableOpacity
             onPress={takePhoto}
             disabled={isRecording}
             className="w-20 h-20 rounded-full border-4 border-gray-300 items-center justify-center"
           >
              <View className="w-16 h-16 bg-white rounded-full" />
           </TouchableOpacity>
           
           {/* Spacer for layout balance */}
           <View className="w-14" /> 
        </View>
      </View>
    </Modal>
  );
}
