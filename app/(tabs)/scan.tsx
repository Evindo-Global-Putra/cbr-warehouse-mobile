import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function ScanScreen() {
  return (
    <SafeAreaView className="flex-1 bg-gray-100">
      <View className="flex-1 items-center justify-center">
        <Text className="text-2xl font-bold text-gray-900 mb-2">Warehouse Scan</Text>
        <Text className="text-base text-gray-500">Scanner functionality coming soon</Text>
      </View>
    </SafeAreaView>
  );
}
