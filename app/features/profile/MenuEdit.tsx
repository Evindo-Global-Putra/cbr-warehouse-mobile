import { AlertModal } from "@/components/AlertModal";
import { PinterestImagePicker } from "@/components/PinterestImagePicker";
import { SuccessModal } from "@/components/SuccessModal";
import {
  useProfile,
  useUpdateProfile,
  useUploadAvatar,
} from "@/hooks/useProfile";
import { ProfileFormType } from "@/lib/types/profile";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  KeyboardTypeOptions,
  Modal,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function EditProfileScreen() {
  const router = useRouter();
  const { data, isLoading } = useProfile();
  const updateMutation = useUpdateProfile();
  const uploadAvatarMutation = useUploadAvatar();

  const [form, setForm] = useState<ProfileFormType>({
    fullName: data?.fullName || "",
    email: data?.email || "",
    phone: data?.phone || "",
    website: data?.website || "",
    bio: data?.bio || "",
    position: data?.position || "",
    status: data?.status || "",
  });
  const [avatar, setAvatar] = useState<string | undefined>(data?.avatar);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [countryCode, setCountryCode] = useState("+62");
  const [showCountryPicker, setShowCountryPicker] = useState(false);
  const [showPinterestPicker, setShowPinterestPicker] = useState(false);
  const [showStatusPicker, setShowStatusPicker] = useState(false);
  
  const statusOptions = [
    "Sedang Bekerja",
    "Tersedia",
    "Istirahat",
    "Tidak Masuk",
  ];
  const [currentEditField, setCurrentEditField] = useState<{
    key: keyof ProfileFormType;
    label: string;
    keyboardType?: KeyboardTypeOptions;
  } | null>(null);
  const [tempValue, setTempValue] = useState("");

  const handleEditField = (key: keyof ProfileFormType, label: string, value: string | undefined, keyboardType: KeyboardTypeOptions = 'default') => {
    setCurrentEditField({ key, label, keyboardType });
    setTempValue(value || "");
  };

  const saveEditField = () => {
    if (currentEditField) {
      handleChange(currentEditField.key, tempValue);
      setCurrentEditField(null);
    }
  };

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

  const countryCodes = [
    "+62", // Indonesia
    "+1", // USA/Canada
    "+44", // UK
    "+60", // Malaysia
    "+65", // Singapore
    "+81", // Japan
    "+82", // South Korea
    "+86", // China
    "+91", // India
    "+61", // Australia
    "+49", // Germany
    "+33", // France
    "+39", // Italy
    "+34", // Spain
    "+31", // Netherlands
    "+7", // Russia
    "+55", // Brazil
    "+52", // Mexico
    "+66", // Thailand
    "+84", // Vietnam
    "+63", // Philippines
  ];

  useEffect(() => {
    if (data) {
      // Try to extract country code if phone starts with one of them
      let initialCode = "+62";
      let phoneNumber = data.phone || "";

      // Sort country codes by length (descending) to match longest prefix first
      const sortedCodes = [...countryCodes].sort((a, b) => b.length - a.length);

      for (const code of sortedCodes) {
        if (phoneNumber.startsWith(code)) {
          initialCode = code;
          phoneNumber = phoneNumber.slice(code.length);
          break;
        }
      }

      setForm({
        fullName: data.fullName,
        email: data.email,
        phone: phoneNumber,
        website: data.website,
        bio: data.bio,
        position: data.position,
        status: data.status,
      });
      setCountryCode(initialCode);
      setAvatar(data.avatar);
    }
  }, [data]);

  const isSaving = updateMutation.isPending || uploadAvatarMutation.isPending;

  const handlePickAvatar = () => {
    setShowPinterestPicker(true);
  };

  const onSelectAvatar = async (selectedUri: string) => {
    setAvatar(selectedUri);
    try {
      await uploadAvatarMutation.mutateAsync(selectedUri);
    } catch {
      showAlert("Upload failed", "Could not update profile picture.", "error");
    }
  };

  const handleChange = (key: keyof ProfileFormType, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = async () => {
    try {
      const finalForm = {
        ...form,
        phone: `${countryCode}${form.phone}`,
      };
      await updateMutation.mutateAsync(finalForm);
      setShowSuccessModal(true);
    } catch (error: any) {
      console.log("Profile update error:", error);
      console.log("Error response:", error?.response?.data);
      showAlert(
        "Update failed",
        error?.response?.data?.message || "Please try again.",
        "error"
      );
    }
  };

  const handleSuccessClose = () => {
    setShowSuccessModal(false);
    router.back();
  };

  type FieldConfig = {
    key: keyof ProfileFormType;
    label: string;
    placeholder: string;
    icon: keyof typeof Ionicons.glyphMap;
    keyboardType: KeyboardTypeOptions;
  };

  const fields: FieldConfig[] = useMemo(
    () => [
      {
        key: "email",
        label: "Email",
        placeholder: "Tuliskan Email",
        icon: "mail-outline",
        keyboardType: "email-address",
      },
      // Phone is handled separately now
      {
        key: "fullName",
        label: "Nama",
        placeholder: "Tuliskan Nama",
        icon: "person-outline",
        keyboardType: "default",
      },
      {
        key: "position",
        label: "Jabatan",
        placeholder: "Tuliskan Jabatan",
        icon: "briefcase-outline",
        keyboardType: "default",
      },
      {
        key: "status",
        label: "Status",
        placeholder: "Tuliskan Status",
        icon: "pulse-outline",
        keyboardType: "default",
      },
    ],
    []
  );

  // if (isLoading && !data) {
  //   return (
  //     <View className="flex-1 items-center justify-center bg-gray-50">
  //      <Text className="text-sm text-gray-900 mb-2 font-bold">Memuat...</Text>
  //       <ActivityIndicator size="large" color="#1E57E2" />
  //     </View>
  //   );
  // }

  return (
    <View className="flex-1 bg-white">
      <SuccessModal
        visible={showSuccessModal}
        message="Your profile has been saved successfully."
        onClose={handleSuccessClose}
      />
      <PinterestImagePicker
        visible={showPinterestPicker}
        onClose={() => setShowPinterestPicker(false)}
        onSelect={onSelectAvatar}
      />
      <AlertModal
        visible={alertVisible}
        title={alertTitle}
        message={alertMessage}
        type={alertType}
        onClose={() => setAlertVisible(false)}
      />

      {/* Generic Edit Field Modal */}
      <Modal
        visible={!!currentEditField}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setCurrentEditField(null)}
      >
        <TouchableOpacity
          className="flex-1 bg-black/50 justify-center items-center p-4"
          activeOpacity={1}
          onPress={() => setCurrentEditField(null)}
        >
          <View className="bg-white w-full max-w-sm rounded-3xl p-6 shadow-xl" onStartShouldSetResponder={() => true}>
             <Text className="text-xl font-bold text-gray-900 mb-1">
                Edit {currentEditField?.label}
             </Text>
             <Text className="text-sm text-gray-500 mb-6">
                Perbarui {currentEditField?.label?.toLowerCase()} Anda di bawah ini.
             </Text>

             <TextInput
                className={`bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-lg text-gray-900 mb-6 ${currentEditField?.key === 'bio' ? 'h-32 text-base' : ''}`}
                value={tempValue}
                onChangeText={setTempValue}
                placeholder={`Enter ${currentEditField?.label}`}
                placeholderTextColor="#9CA3AF"
                autoFocus={true}
                multiline={currentEditField?.key === 'bio'}
                textAlignVertical={currentEditField?.key === 'bio' ? 'top' : 'center'}
                keyboardType={currentEditField?.keyboardType || 'default'}
                autoCapitalize={currentEditField?.key === 'email' || currentEditField?.key === 'website' ? 'none' : 'sentences'}
             />

             <View className="flex-row gap-3">
                <TouchableOpacity 
                    className="flex-1 bg-gray-100 py-3 rounded-xl items-center"
                    onPress={() => setCurrentEditField(null)}
                >
                    <Text className="text-gray-900 font-semibold text-base">Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                    className="flex-1 bg-blue-600 py-3 rounded-xl items-center shadow-sm shadow-blue-200"
                    onPress={saveEditField}
                >
                    <Text className="text-white font-semibold text-base">Save</Text>
                </TouchableOpacity>
             </View>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Country Picker Modal */}
      <Modal
        visible={showCountryPicker}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowCountryPicker(false)}
      >
        <TouchableOpacity
          className="flex-1 bg-black/50 justify-center items-center"
          activeOpacity={1}
          onPress={() => setShowCountryPicker(false)}
        >
          <View className="bg-white w-3/4 rounded-3xl overflow-hidden max-h-[70%]">
            <View className="p-4 border-b border-gray-100 bg-white">
              <Text className="text-lg font-bold text-center text-gray-900">
                Select Country Code
              </Text>
            </View>
            <ScrollView>
              {countryCodes.map((code) => (
                <TouchableOpacity
                  key={code}
                  className="p-4 border-b border-gray-100 items-center"
                  onPress={() => {
                    setCountryCode(code);
                    setShowCountryPicker(false);
                  }}
                >
                  <Text className="text-lg font-medium text-gray-900">
                    {code}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Status Selection Modal */}
      <Modal
        visible={showStatusPicker}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowStatusPicker(false)}
      >
        <TouchableOpacity
          className="flex-1 bg-black/50 justify-center items-center p-4"
          activeOpacity={1}
          onPress={() => setShowStatusPicker(false)}
        >
          <View className="bg-white w-full max-w-sm rounded-3xl overflow-hidden shadow-xl" onStartShouldSetResponder={() => true}>
            <View className="p-6 border-b border-gray-100">
              <Text className="text-lg font-bold text-gray-900">Pilih Status Pekerjaan</Text>
              {/* <Text className="text-sm text-gray-500 mt-1">Pilih status kerja Anda saat ini.</Text> */}
            </View>
            <ScrollView className="h-auto">
              {statusOptions.map((option) => (
                <TouchableOpacity
                  key={option}
                  className="p-4 pl-6 border-b border-gray-50 flex-row items-center justify-between active:bg-gray-50"
                  onPress={() => {
                    handleChange('status', option);
                    setShowStatusPicker(false);
                  }}
                >
                  <Text className={`text-base ${form.status === option ? 'font-bold text-blue-600' : 'text-gray-700'}`}>
                    {option}
                  </Text>
                  {form.status === option && (
                    <Ionicons name="checkmark-circle" size={24} color="#2563EB" />
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
            <TouchableOpacity 
              className="p-4 items-center bg-gray-50"
              onPress={() => setShowStatusPicker(false)}
            >
              <Text className="text-gray-600 font-semibold">Batal</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>

      <SafeAreaView edges={["top"]} className="bg-white">
        <View className="px-5 pt-2 pb-2 flex-row items-center justify-between">
          <TouchableOpacity onPress={() => router.back()} className="p-2 -ml-2">
            <Ionicons name="chevron-back" size={28} color="black" />
          </TouchableOpacity>
          <Text className="text-black text-lg font-bold">Sesuaikan Profil</Text>
          <View style={{ width: 32 }} />
        </View>
      </SafeAreaView>

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
        keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
      >
        <ScrollView
          className="flex-1"
          contentContainerStyle={{ paddingBottom: 100 }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Avatar Section */}
          <View className="items-center mt-6 mb-8">
            <TouchableOpacity onPress={handlePickAvatar} activeOpacity={0.8}>
                <View className="relative">
                    <View className="w-28 h-28 rounded-full overflow-hidden bg-white">
                        {avatar ? (
                        <Image
                            source={{ uri: avatar }}
                            className="w-full h-full"
                            resizeMode="cover"
                        />
                        ) : (
                        <View className="w-full h-full items-center justify-center border border-gray-300 rounded-full">
                            <Image 
                                source={require('@/assets/images/person.png')}
                                className="w-20 h-20" 
                                resizeMode="contain" 
                            />
                        </View>
                        )}
                    </View>
                    {/* Camera Button Badge */}
                    <View className="absolute bottom-0 right-0 bg-white p-2 rounded-3xl shadow-sm border border-gray-100">
                        <Ionicons name="camera" size={16} color="#1F2937" />
                    </View>
                </View>
            </TouchableOpacity>
          </View>

          {/* Public Info Section */}
          <View className="mx-4 bg-white rounded-3xl shadow-md border border-gray-100 overflow-hidden mb-6">
            
            {/* Name */}
            <TouchableOpacity 
                activeOpacity={0.7}
                onPress={() => handleEditField('fullName', 'Nama', form.fullName)}
                className="flex-row items-center justify-between p-4 border-b border-gray-100"
            >
                <Text className="text-base font-medium text-gray-900 w-24">Nama</Text>
                <View className="flex-1 flex-row items-center justify-end">
                    <Text className="flex-1 text-right text-gray-600 mr-2 text-base" numberOfLines={1}>
                        {form.fullName || "Tuliskan nama"}
                    </Text>
                    <Ionicons name="chevron-forward" size={20} color="#C7C7CC" />
                </View>
            </TouchableOpacity>
            
            {/* Position */}
             <TouchableOpacity 
                activeOpacity={0.7}
                // onPress={() => handleEditField('position', 'Position', form.position)}
                className="flex-row items-center justify-between p-4 border-b border-gray-100"
             >
                <Text className="text-base font-medium text-gray-900 w-24">Posisi</Text>
                <View className="flex-1 flex-row items-center justify-end">
                    <Text className="flex-1 text-right text-gray-600 mr-2 text-base" numberOfLines={1}>
                        {form.position || "Admin Export"}
                    </Text>
                    {/* <Ionicons name="chevron-forward" size={20} color="#C7C7CC" /> */}
                </View>
            </TouchableOpacity>

            {/* Status */}
             <TouchableOpacity 
                activeOpacity={0.7}
                onPress={() => setShowStatusPicker(true)}
                className="flex-row items-center justify-between p-4"
             >
                <Text className="text-base font-medium text-gray-900 w-24">Status</Text>
                <View className="flex-1 flex-row items-center justify-end">
                    <Text className="flex-1 text-right text-gray-600 mr-2 text-base" numberOfLines={1}>
                        {form.status || "Pilih Status"}
                    </Text>
                    <Ionicons name="chevron-forward" size={20} color="#C7C7CC" />
                </View>
            </TouchableOpacity>
            {/* <TouchableOpacity 
                activeOpacity={0.7}
                onPress={() => handleEditField('bio', 'Bio', form.bio)}
                className="flex-row items-center justify-between p-4 border-b border-gray-100"
            >
                <Text className="text-base font-medium text-gray-900 w-24">Bio</Text>
                <View className="flex-1 flex-row items-center justify-end">
                    <Text className="flex-1 text-right text-gray-600 mr-2 text-base" numberOfLines={1}>
                         {form.bio ? form.bio.replace(/\n/g, " ") : "Add Bio"}
                    </Text>
                    <Ionicons name="chevron-forward" size={20} color="#C7C7CC" />
                </View>
            </TouchableOpacity> */}

               {/* Email */}
            {/* <TouchableOpacity 
                activeOpacity={0.7}
                onPress={() => handleEditField('email', 'Email', form.email, 'email-address')}
                className="flex-row items-center justify-between p-4 border-b border-gray-100"
            >
                <Text className="text-base font-medium text-gray-900 w-24">Email</Text>
                <View className="flex-1 flex-row items-center justify-end">
                    <Text className="flex-1 text-right text-gray-600 mr-2 text-base" numberOfLines={1}>
                         {form.email || "Email"}
                    </Text>
                    <Ionicons name="chevron-forward" size={20} color="#C7C7CC" />
                </View>
            </TouchableOpacity> */}

             {/* Phone */}
             {/* <View className="flex-row items-center justify-between p-4 border-b border-gray-100">
                <Text className="text-base font-medium text-gray-900 w-24">Phone</Text>
                <View className="flex-1 flex-row items-center justify-end">
                    <TouchableOpacity 
                        onPress={() => setShowCountryPicker(true)}
                        className="mr-2"
                    >
                         <Text className="text-base text-gray-600">{countryCode}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity 
                        className="flex-1"
                        onPress={() => handleEditField('phone', 'Phone', form.phone, 'phone-pad')}
                    >
                         <Text className="text-right text-gray-600 mr-2 text-base" numberOfLines={1}>
                            {form.phone || "Phone Number"}
                        </Text>
                    </TouchableOpacity>
                    <Ionicons name="chevron-forward" size={20} color="#C7C7CC" />
                </View>
            </View> */}

            {/* Website */}
            {/* <TouchableOpacity 
                activeOpacity={0.7}
                onPress={() => handleEditField('website', 'Website', form.website, 'url')}
                className="flex-row items-center justify-between p-4"
            >
                <Text className="text-base font-medium text-gray-900 w-24">Website</Text>
                <View className="flex-1 flex-row items-center justify-end">
                    <Text className="flex-1 text-right text-gray-600 mr-2 text-base" numberOfLines={1}>
                        {form.website || "Add Website"}
                    </Text>
                    <Ionicons name="chevron-forward" size={20} color="#C7C7CC" />
                </View>
            </TouchableOpacity> */}
          </View>


             {/* Save Button */}
             <View className="px-4">
                <TouchableOpacity
                    activeOpacity={0.7}
                    className="w-full bg-blue-600 py-4 rounded-3xl items-center h-13 shadow-sm shadow-blue-200"
                    onPress={handleSave}
                    disabled={isSaving}
                    >
                    {isSaving ? (
                        <ActivityIndicator color="white" />
                    ) : (
                        <Text className="text-white text-md font-bold">
                        Simpan Perubahan
                        </Text>
                    )}
                </TouchableOpacity>
             </View>

        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

