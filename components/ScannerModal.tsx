import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import { Modal, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Camera, useCameraDevice, useCodeScanner } from 'react-native-vision-camera';

interface ScannerModalProps {
  visible: boolean;
  onClose: () => void;
  onScan: (code: string) => void;
}

export function ScannerModal({ visible, onClose, onScan }: ScannerModalProps) {
  const device = useCameraDevice('back');
  const [isScanning, setIsScanning] = useState(true);

  const codeScanner = useCodeScanner({
    codeTypes: ['qr', 'ean-13'],
    onCodeScanned: (codes) => {
        if (isScanning && codes.length > 0) {
            const code = codes[0];
            if (code.value) {
                setIsScanning(false);
                // Vibrate or sound could be added here
                onScan(code.value);
                // Reset scanning after a delay or keep it false until closed? 
                // Usually for multiple scans we want to reset.
                setTimeout(() => setIsScanning(true), 1500); 
            }
        }
    }
  });

  useEffect(() => {
      if (visible) setIsScanning(true);
  }, [visible]);

  if (!device) return null;

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={StyleSheet.absoluteFill} className="bg-black">
        <Camera
          style={StyleSheet.absoluteFill}
          device={device}
          isActive={visible}
          codeScanner={codeScanner}
        />
        
        {/* Helper Text */}
        {/* <View className="absolute top-20 left-0 right-0 items-center">
             <Text className="text-white font-bold text-lg drop-shadow-md">Scan QR/Barcode</Text>
        </View> */}

        {/* Focus Frame */}
        <View className="flex-1 items-center justify-center">
            <View className="w-64 h-64 border-2 border-white rounded-xl bg-transparent justify-between" >
                <View className="flex-row justify-between">
                    <View className="w-4 h-4 border-l-4 border-t-4 border-blue-500" />
                    <View className="w-4 h-4 border-r-4 border-t-4 border-blue-500" />
                </View>
                <View className="flex-row justify-between">
                    <View className="w-4 h-4 border-l-4 border-b-4 border-blue-500" />
                    <View className="w-4 h-4 border-r-4 border-b-4 border-blue-500" />
                </View>
            </View>
        </View>

        {/* Close Button */}
        <TouchableOpacity 
            onPress={onClose} 
            className="absolute top-12 right-6 bg-black/50 p-2 rounded-full"
        >
            <Ionicons name="close" size={30} color="white" />
        </TouchableOpacity>
        
        {/* Bottom Instructions */}
        <View className="absolute bottom-10 left-0 right-0 items-center">
            {/* <Text className="text-white bg-black/60 px-4 py-2 rounded-full overflow-hidden">
                Align code within the frame
            </Text> */}
        </View>
      </View>
    </Modal>
  );
}
