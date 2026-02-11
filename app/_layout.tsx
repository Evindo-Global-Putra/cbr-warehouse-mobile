import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import * as Notifications from 'expo-notifications';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';
import "../global.css";

import { useColorScheme } from '@/hooks/use-color-scheme';

// Configure how notifications should be handled when app is in foreground
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export const unstable_settings = {
  anchor: '(tabs)',
};

const queryClient = new QueryClient();

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
        <Stack>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal', headerShown: false }} />
          <Stack.Screen name="index" options={{ headerShown: false }} />
          <Stack.Screen name="features/profile/MenuEdit" options={{ headerShown: false }} />
          <Stack.Screen name="(auth)/login" options={{ headerShown: false }} />
          <Stack.Screen name="(auth)/forgot-password" options={{ headerShown: false }} />
          <Stack.Screen name="(auth)/register" options={{ headerShown: false }} />
          <Stack.Screen name="(auth)/onboarding" options={{ headerShown: false }} />
          <Stack.Screen name="features/form/masuk-gudang/index" options={{ headerShown: false }} />
          <Stack.Screen name="features/form/masuk-aksesoris/index" options={{ headerShown: false }} />
          <Stack.Screen name="features/form/keluar-gudang/index" options={{ headerShown: false }} />
          <Stack.Screen name="features/form/invoice/index" options={{ headerShown: false }} />
          <Stack.Screen name="features/form/loading/index" options={{ headerShown: false }} />
          <Stack.Screen name="features/form/notice-gudang/index" options={{ headerShown: false }} />
          <Stack.Screen name="features/form/packing-list/index" options={{ headerShown: false }} />
          <Stack.Screen name="features/form/purchase-order/index" options={{ headerShown: false }} />
          <Stack.Screen name="features/form/surat-jalan/index" options={{ headerShown: false }} />
          <Stack.Screen name="features/stok-gudang/index" options={{ headerShown: false }} />
          <Stack.Screen name="features/form/loading-gudang/index" options={{ headerShown: false }} />
          <Stack.Screen name="features/warehouse/index" options={{ headerShown: false }} />
           <Stack.Screen name="features/warehouse/detail" options={{ headerShown: false }} />
        </Stack>
        <StatusBar style="auto" />
      </ThemeProvider>
    </QueryClientProvider>
  );
}
