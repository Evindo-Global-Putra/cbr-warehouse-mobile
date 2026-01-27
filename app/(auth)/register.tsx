import { AlertModal } from "@/components/AlertModal";
import { SuccessModal } from "@/components/SuccessModal";
import { useRegister } from "@/hooks/use-auth";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { Link, useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function RegisterScreen() {
  const router = useRouter();
  const registerMutation = useRegister();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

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

  const handleRegister = async () => {
    if (!username.trim() || !email.trim() || !fullName.trim() || !password.trim()) {
      showAlert("Error", "Please fill all required fields", "error");
      return;
    }

    if (password !== confirmPassword) {
      showAlert("Error", "Passwords do not match", "error");
      return;
    }

    if (password.length < 6) {
      showAlert("Error", "Password must be at least 6 characters", "error");
      return;
    }

    try {
      await registerMutation.mutateAsync({
        username,
        email,
        password,
        fullName,
      });
      setShowSuccessModal(true);
    } catch (error) {
      showAlert("Registration Failed", "Please try again.", "error");
    }
  };

  const handleSuccessClose = () => {
    setShowSuccessModal(false);
    router.replace("/(auth)/login");
  };

  const handleSocialLogin = (provider: "google" | "facebook" | "apple") => {
    showAlert("Coming Soon", `${provider} registration will be available soon`, "info");
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      className="flex-1 bg-white"
      keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
    >
      <SuccessModal
        visible={showSuccessModal}
        message="Your account has been created successfully!"
        buttonText="Login Now"
        onClose={handleSuccessClose}
      />
      <AlertModal
        visible={alertVisible}
        title={alertTitle}
        message={alertMessage}
        type={alertType}
        onClose={() => setAlertVisible(false)}
      />
      <SafeAreaView className="flex-1">
        <ScrollView
          contentContainerStyle={{ flexGrow: 1, paddingBottom: 100 }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View className="flex-1 px-6 pt-8 pb-6">
            {/* Header */}
            <View className="items-center mb-8">
                 <Image
                        source={require('@/assets/images/icon.png')}
                        style={{ width: 100, height: 100, alignSelf: 'center' }}
                      />
              <Text className="text-xl font-bold text-blue-600 mb-2 mt-4">
                Welcome to CBR Motor
              </Text>
              <Text className="text-gray-600 text-lg text-center mt-4 font-bold">
                Create Account
              </Text>
            </View>

            {/* Form */}
            <View className="mb-6">
              {/* Full Name Input */}
              <View className="mb-4">
                <Text className="text-gray-700 text-sm font-medium mb-2">
                  Full Name
                </Text>
                <View className="flex-row items-center border border-blue-200 rounded-2xl px-4 py-3 bg-white">
                  <Ionicons name="person-outline" size={20} color="#94A3B8" />
                  <TextInput
                    className="flex-1 ml-3 text-gray-900"
                    placeholder="Enter your full name"
                    placeholderTextColor="#94A3B8"
                    autoCapitalize="words"
                    value={fullName}
                    onChangeText={setFullName}
                  />
                </View>
              </View>

              {/* Username Input */}
              <View className="mb-4">
                <Text className="text-gray-700 text-sm font-medium mb-2">
                  Username
                </Text>
                <View className="flex-row items-center border border-blue-200 rounded-2xl px-4 py-3 bg-white">
                  <Ionicons name="at-outline" size={20} color="#94A3B8" />
                  <TextInput
                    className="flex-1 ml-3 text-gray-900"
                    placeholder="Enter your username"
                    placeholderTextColor="#94A3B8"
                    autoCapitalize="none"
                    autoComplete="username"
                    value={username}
                    onChangeText={setUsername}
                  />
                </View>
              </View>

              {/* Email Input */}
              <View className="mb-4">
                <Text className="text-gray-700 text-sm font-medium mb-2">
                  Email
                </Text>
                <View className="flex-row items-center border border-blue-200 rounded-2xl px-4 py-3 bg-white">
                  <Ionicons name="mail-outline" size={20} color="#94A3B8" />
                  <TextInput
                    className="flex-1 ml-3 text-gray-900"
                    placeholder="Enter your email"
                    placeholderTextColor="#94A3B8"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoComplete="email"
                    value={email}
                    onChangeText={setEmail}
                  />
                </View>
              </View>

              {/* Password Input */}
              <View className="mb-4">
                <Text className="text-gray-700 text-sm font-medium mb-2">
                  Password
                </Text>
                <View className="flex-row items-center border border-blue-200 rounded-2xl px-4 py-3 bg-white">
                  <Ionicons
                    name="lock-closed-outline"
                    size={20}
                    color="#94A3B8"
                  />
                  <TextInput
                    className="flex-1 ml-3 text-gray-900 h-12"
                    placeholder="Enter your password"
                    placeholderTextColor="#94A3B8"
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                    autoComplete="password-new"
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

              {/* Confirm Password Input */}
              <View className="mb-4">
                <Text className="text-gray-700 text-sm font-medium mb-2">
                  Confirm Password
                </Text>
                <View className="flex-row items-center border border-blue-200 rounded-2xl px-4 py-3 bg-white">
                  <Ionicons
                    name="lock-closed-outline"
                    size={20}
                    color="#94A3B8"
                  />
                  <TextInput
                    className="flex-1 ml-3 text-gray-900 h-12"
                    placeholder="Confirm your password"
                    placeholderTextColor="#94A3B8"
                    secureTextEntry={!showConfirmPassword}
                    autoCapitalize="none"
                    autoComplete="password-new"
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                  />
                  <TouchableOpacity
                    onPress={() =>
                      setShowConfirmPassword(!showConfirmPassword)
                    }
                    className="ml-2"
                  >
                    <Ionicons
                      name={
                        showConfirmPassword ? "eye-off-outline" : "eye-outline"
                      }
                      size={20}
                      color="#94A3B8"
                    />
                  </TouchableOpacity>
                </View>
              </View>

              {/* Register Button */}
              <KeyboardAvoidingView>
                       <TouchableOpacity
                onPress={handleRegister}
                disabled={registerMutation.isPending}
                className={`rounded-2xl py-4 items-center ${
                  registerMutation.isPending ? "bg-blue-300" : "bg-blue-600"
                }`}
                activeOpacity={0.8}
              >
                {registerMutation.isPending ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text className="text-white text-base font-semibold overflow-scroll">
                    Sign up
                  </Text>
                )}
              </TouchableOpacity>
              </KeyboardAvoidingView>
             

              {/* Login Link */}
              <View className="flex-row justify-center mt-4">
                <Text className="text-gray-500 text-sm">
                  Already have an account?{" "}
                </Text>
                <Link href={"/(auth)/login" as any} asChild>
                  <TouchableOpacity>
                    <Text className="text-blue-600 text-sm font-medium">
                      Login
                    </Text>
                  </TouchableOpacity>
                </Link>
              </View>
            </View>

          
            {/* <View className="flex-row items-center mb-6">
              <View className="flex-1 h-px bg-gray-200" />
              <Text className="mx-4 text-gray-500 text-sm">
                Or continue with
              </Text>
              <View className="flex-1 h-px bg-gray-200" />
            </View>

           
            <View className="flex-row justify-center gap-4 mb-6">
            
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
            </View> */}
          </View>
        </ScrollView>
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
}

