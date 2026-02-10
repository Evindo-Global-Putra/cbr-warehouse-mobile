import { api } from "./api";

export interface UserProfile {
  id: string;
  fullName: string;
  role: string;
  email: string;
  phone: string;
  website: string;
  bio?: string;
  position?: string;
  avatar?: string;
  status?: string;
}

export const profileAPI = {
  async getProfile(): Promise<UserProfile> {
    try {
      const response = await api.get<UserProfile>("/profile");
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || "Failed to fetch profile");
    }
  },

  async updateProfile(payload: Partial<UserProfile>): Promise<UserProfile> {
    try {
      const response = await api.patch<UserProfile>("/profile", payload);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || "Failed to update profile");
    }
  },

  async uploadAvatar(uri: string): Promise<string> {
    const formData = new FormData();
    const filename = uri.split('/').pop() || 'avatar.jpg';
    
    // Append file to FormData
    // Note: react-native FormData requires 'uri', 'name', 'type'
    formData.append('file', {
      uri,
      name: filename,
      type: 'image/jpeg',
    } as any);

    try {
      const response = await api.post<{ avatarUrl: string }>("/profile/avatar", formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data.avatarUrl;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || "Failed to upload avatar");
    }
  },
};
