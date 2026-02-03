import { Ionicons } from '@expo/vector-icons';
import { CameraView, useCameraPermissions } from 'expo-camera';
import React, { useEffect, useState } from 'react';
import { Button, Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface ScannerModalProps {
  visible: boolean;
  onClose: () => void;
  onScan: (code: string) => void;
}

export function ScannerModal({ visible, onClose, onScan }: ScannerModalProps) {
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);

  useEffect(() => {
    if (visible) {
        setScanned(false);
    }
  }, [visible]);

  if (!permission) {
    // Camera permissions are still loading.
    return <View />;
  }

  if (!permission.granted) {
    // Camera permissions are not granted yet.
    return (
      <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
        <View style={styles.container}>
            <Text style={styles.message}>Kami membutuhkan izin anda untuk menggunakan kamera</Text>
            <Button onPress={requestPermission} title="grant permission" />
            <Button onPress={onClose} title="close" />
        </View>
      </Modal>
    );
  }

  const handleBarcodeScanned = ({ data }: { data: string }) => {
    if (scanned) return;
    setScanned(true);
    // Vibrate or sound could be added here
    onScan(data);
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={styles.container}>
        <CameraView
          style={StyleSheet.absoluteFillObject}
          facing="back"
          onBarcodeScanned={scanned ? undefined : handleBarcodeScanned}
          barcodeScannerSettings={{
            barcodeTypes: ["qr", "ean13"],
          }}
        />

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
             {scanned && (
                <TouchableOpacity onPress={() => setScanned(false)} className="bg-blue-500 px-4 py-2 rounded-full">
                    <Text className="text-white font-bold">Tap to Scan Again</Text>
                </TouchableOpacity>
             )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    backgroundColor: "black"
  },
  message: {
    textAlign: 'center',
    paddingBottom: 10,
    color: "white"
  },
});
