import { AlertModal } from "@/components/AlertModal";
import { useLogin } from "@/hooks/use-auth";
import { useAuthStore } from "@/store/authStore";
import { Ionicons } from "@expo/vector-icons";
// import { Image } from "expo-image";
import { Link, useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function LoginScreen() {
  const router = useRouter();
  const loginMutation = useLogin();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const login = useAuthStore((state) => state.login);

  // Alert Modal State
  const [alertVisible, setAlertVisible] = useState(false);
  const [alertTitle, setAlertTitle] = useState("");
  const [alertMessage, setAlertMessage] = useState("");
  const [alertType, setAlertType] = useState<
    "success" | "error" | "warning" | "info"
  >("info");



  const showAlert = (
    title: string,
    message: string,
    type: "success" | "error" | "warning" | "info" = "info"
  ) => {
    setAlertTitle(title);
    setAlertMessage(message);
    setAlertType(type);
    setAlertVisible(true);
  };

  const handleLogin = async () => {
    if (!username.trim() || !password.trim()) {
      showAlert("Kesalahan", "Mohon Masukan Email dan Password", "error");
      return;
    }

    try {
      const data = await loginMutation.mutateAsync({ username, password });
      // Update auth state immediately
      login(data.token, data.user);
      // AuthGuard will redirect to home
      router.replace("/(tabs)");
    } catch (error) {
      console.log(error);
      showAlert(
        "Login Gagal",
        "Email atau Password Salah. Silahkan Coba Lagi.",
        "error"
      );
    }
  };

  const handleBypassLogin = async () => {
    const mockUser = {
      id: "bypass-id",
      username: "Guest",
      email: "admincbr@gmail.com",
      fullName: "Admin Gudang",
    };
    login("mock-token", mockUser);
    
    // Small delay to ensure state updates propagate
    setTimeout(() => {
      router.replace("/(tabs)");
    }, 100);
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      className="flex-1 bg-white"
    >
      <AlertModal
        visible={alertVisible}
        title={alertTitle}
        message={alertMessage}
        type={alertType}
        onClose={() => setAlertVisible(false)}
      />
      
      <SafeAreaView className="flex-1">
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          showsVerticalScrollIndicator={false}
        >
          <View className="flex-1 px-6 pt-8 pb-6">
            {/* Header */}
            <View className="items-center mb-8">
                <Image
                    source={require('@/assets/images/cbrwhite.png')}
                    style={{ width: 400, height: 100, alignSelf: 'center' }}
                />
              {/* <Text className="text-xl font-bold text-blue-600 mb-2 mt-4">
                CBR Motor
              </Text> */}
                <Image 
                    source={require('@/assets/images/render.png')}
                    className="w-64 h-64" 
                    resizeMode="cover" 
                                 />
              {/* <Text className="text-gray-600 text-lg text-center mt-4 font-bold">
                Login to your Account
              </Text> */}
            </View>

            {/* Form */}  
            <View className="mb-6">
              {/* Username Input */}
              <View className="mb-4">
                <Text className="text-gray-700 text-sm font-medium mb-2">
                Email
                </Text>
                <View className="flex-row items-center border border-blue-300 rounded-2xl px-4 py-1 bg-white">
                  <Ionicons name="person-outline" size={20} color="#94A3B8" />
                  <TextInput
                    className="flex-1 ml-3 text-black text-sm"
                    placeholder="Masukan Email"
                    placeholderTextColor="#94A3B8"
                    autoCapitalize="none"
                    autoComplete="username"
                    value={username}
                    onChangeText={setUsername}
                  />
                </View>
              </View>

              {/* Password Input */}
              <View className="mb-4">
                <Text className="text-gray-700 text-sm font-medium mb-2">
                  Password
                </Text>
                <View className="flex-row items-center border border-blue-300 rounded-2xl px-4 py-1 bg-white">
                  <Ionicons
                    name="lock-closed-outline"
                    size={20}
                    color="#94A3B8"
                  />
                  <TextInput
                    className="flex-1 ml-3 text-black text-sm"
                    placeholder="Masukan Password"
                    placeholderTextColor="#94A3B8"
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                    autoComplete="password"
                    value={password}
                    onChangeText={setPassword}
                  />
                  <TouchableOpacity
                    onPress={() => setShowPassword(!showPassword)}
                    className="ml-2"
                  >
                    <Ionicons
                      name={showPassword ? "eye-off-outline" : "eye-outline"}
                      size={20}
                      color="#94A3B8"
                    />
                  </TouchableOpacity>
                </View>
              </View>

              {/* Forgot Password */}
              <Link href={"/(auth)/forgot-password" as any} asChild>
                <TouchableOpacity className="self-end mb-6">
                  <Text className="text-blue-600 text-sm font-medium">
                    Lupa Password?
                  </Text>
                </TouchableOpacity>
              </Link>

              {/* Login Button */}
              <TouchableOpacity
                onPress={handleLogin}
                disabled={loginMutation.isPending}
                className={`rounded-2xl py-3 items-center ${
                  loginMutation.isPending ? "bg-blue-300" : "bg-blue-600"
                }`}
                activeOpacity={0.8}
              >
                {loginMutation.isPending ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text className="text-white text-base font-semibold">
                    Masuk
                  </Text>
                )}
              </TouchableOpacity>

              <TouchableOpacity
                onPress={handleBypassLogin}
                className="rounded-2xl py-3 mt-4 items-center bg-gray-500"
                activeOpacity={0.8}
              >
                <Text className="text-white text-base font-semibold">
                  Bypass
                </Text>
              </TouchableOpacity>

              {/* Create Account Link */}
              {/* <View className="flex-row justify-center mt-4">
                <Text className="text-gray-500 text-sm">
                  Don't have an account?{" "}
                </Text>
                <Link href={"/(auth)/register" as any} asChild>
                  <TouchableOpacity>
                    <Text className="text-blue-600 text-sm font-medium">
                      Create new account
                    </Text>
                  </TouchableOpacity>
                </Link>
              </View> */}
            </View>

            {/* <View className="flex-row items-center mb-6">
              <View className="flex-1 h-px bg-gray-200" />
              <Text className="mx-4 text-gray-500 text-sm">
                Or continue with
              </Text>
              <View className="flex-1 h-px bg-gray-200" />
            </View>

          
            <KeyboardAvoidingView className="flex-row justify-center gap-4 mb-12">
            
              <TouchableOpacity
                onPress={() => handleSocialLogin("google")}
                className="w-14 h-14 border border-gray-200 rounded-full items-center justify-center bg-white"
                activeOpacity={0.7}
              >
                <Text className="text-lg font-bold text-gray-700">G</Text>
              </TouchableOpacity>

            
              <TouchableOpacity
                onPress={() => handleSocialLogin("facebook")}
                className="w-14 h-14 border border-gray-200 rounded-full items-center justify-center bg-white"
                activeOpacity={0.7}
              >
                <Text className="text-lg font-bold text-blue-600">f</Text>
              </TouchableOpacity>

             
              <TouchableOpacity
                onPress={() => handleSocialLogin("apple")}
                className="w-14 h-14 border border-gray-200 rounded-full items-center justify-center bg-white"
                activeOpacity={0.7}
              >
                <Ionicons name="logo-apple" size={24} color="#000" />
              </TouchableOpacity>
            </KeyboardAvoidingView> */}
          </View>
        </ScrollView>
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
}
