import { authAPI } from "@/services/auth";
import { profileAPI, UserProfile } from "@/services/profile";
import { useAuthStore } from "@/store/authStore";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "expo-router";

export const profileKeys = {
  all: ["profile"] as const,
  detail: () => [...profileKeys.all, "detail"] as const,
};

export function useProfile() {
  return useQuery({
    queryKey: profileKeys.detail(),
    queryFn: () => profileAPI.getProfile(),
    staleTime: 5 * 60 * 1000,
  });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  const updateUser = useAuthStore((state) => state.updateUser);

  return useMutation({
    mutationFn: (payload: Partial<UserProfile>) =>
      profileAPI.updateProfile(payload),
    onSuccess: (data) => {
      queryClient.setQueryData(profileKeys.detail(), data);
      // Update auth store with the latest profile data to sync Dashboard
      updateUser({
        fullName: data.fullName,
        email: data.email,
        status: data.status,
      });
    },
  });
}

export function useUploadAvatar() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (uri: string) => profileAPI.uploadAvatar(uri),
    onSuccess: (avatar) => {
      queryClient.setQueryData<UserProfile | undefined>(
        profileKeys.detail(),
        (prev) => (prev ? { ...prev, avatar } : prev)
      );
    },
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  const logout = useAuthStore((state) => state.logout);
  const router = useRouter();

  return useMutation({
    mutationFn: async () => {
      await authAPI.logout();
    },
    onSuccess: async () => {
      // Clear all queries
      queryClient.clear();
      // Logout from store
      logout();
      // Redirect to login
      router.replace("/(auth)/login");
    },
  });
}




