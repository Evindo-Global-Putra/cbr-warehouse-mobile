import { AlertModal } from "@/components/AlertModal";
import { useForgotPassword } from "@/hooks/use-auth";
import { Ionicons } from "@expo/vector-icons";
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

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const forgotPasswordMutation = useForgotPassword();
  const [email, setEmail] = useState("");

  // Alert Modal State
  const [alertVisible, setAlertVisible] = useState(false);
  const [alertTitle, setAlertTitle] = useState("");
  const [alertMessage, setAlertMessage] = useState("");
  const [alertType, setAlertType] = useState<"success" | "error" | "warning" | "info">("info");
  const [onAlertClose, setOnAlertClose] = useState<(() => void) | undefined>(undefined);

  const showAlert = (
    title: string,
    message: string,
    type: "success" | "error" | "warning" | "info" = "info",
    onClose?: () => void
  ) => {
    setAlertTitle(title);
    setAlertMessage(message);
    setAlertType(type);
    setOnAlertClose(() => onClose);
    setAlertVisible(true);
  };

  const handleCloseAlert = () => {
    setAlertVisible(false);
    if (onAlertClose) {
      onAlertClose();
      setOnAlertClose(undefined);
    }
  };

  const handleForgotPassword = async () => {
    if (!email.trim()) {
      showAlert("Error", "Please enter your email address", "error");
      return;
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      showAlert("Error", "Please enter a valid email address", "error");
      return;
    }

    try {
      await forgotPasswordMutation.mutateAsync({ email });
      showAlert(
        "Email Sent",
        "If an account exists with this email, you will receive password reset instructions.",
        "success",
        () => router.back()
      );
    } catch (error) {
      showAlert("Error", "Failed to send forgot password email. Please try again.", "error");
    }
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
        onClose={handleCloseAlert}
      />
      <SafeAreaView className="flex-1">
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          showsVerticalScrollIndicator={false}
        >
          <View className="flex-1 px-6 pt-8 pb-6">
            {/* Back Button */}
            <TouchableOpacity
              onPress={() => router.back()}
              className="mb-6 self-start"
            >
              <Ionicons name="arrow-back" size={24} color="#1F2937" />
            </TouchableOpacity>

            {/* Header */}
            <View className="items-center mb-8">
              <View className="w-20 h-20 bg-blue-100 rounded-full items-center justify-center mb-4">
                <Ionicons name="lock-closed-outline" size={40} color="#3B82F6" />
              </View>
              <Text className="text-3xl font-bold text-gray-900 mb-2">
                Forgot Password?
              </Text>
              <Text className="text-gray-600 text-base text-center px-4">
                Don't worry! Enter your email address and we'll send you a link
                to reset your password.
              </Text>
            </View>

            {/* Form */}
            <View className="mb-6">
              {/* Email Input */}
              <View className="mb-6">
                <Text className="text-gray-700 text-sm font-medium mb-2">
                  Email Address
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

              {/* Submit Button */}
              <TouchableOpacity
                onPress={handleForgotPassword}
                disabled={forgotPasswordMutation.isPending}
                className={`rounded-2xl py-4 items-center ${
                  forgotPasswordMutation.isPending
                    ? "bg-blue-300"
                    : "bg-blue-600"
                }`}
                activeOpacity={0.8}
              >
                {forgotPasswordMutation.isPending ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text className="text-white text-base font-semibold">
                    Send Reset Link
                  </Text>
                )}
              </TouchableOpacity>

              {/* Back to Login */}
              <View className="flex-row justify-center mt-6">
                <Text className="text-gray-500 text-sm">
                  Remember your password?{" "}
                </Text>
                <Link href={"/(auth)/login" as any} asChild>
                  <TouchableOpacity>
                    <Text className="text-blue-600 text-sm font-medium">
                      Back to Login
                    </Text>
                  </TouchableOpacity>
                </Link>
              </View>
            </View>

            {/* Help Text */}
            <View className="mt-auto pt-6">
              <View className="bg-blue-50 rounded-xl p-4 flex-row items-start">
                <Ionicons
                  name="information-circle-outline"
                  size={20}
                  color="#3B82F6"
                  className="mr-2"
                />
                {/* <View className="flex-1">
                  <Text className="text-blue-900 text-sm font-medium mb-1">
                    Need Help?
                  </Text>
                  <Text className="text-blue-700 text-xs">
                    If you don't receive an email within a few minutes, check
                    your spam folder or contact support.
                  </Text>
                </View> */}
              </View>
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
}

