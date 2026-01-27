export interface ProfileType {
  fullName: string;
  email: string;
  phone: string;
  website: string;
  bio?: string;
  position?: string;
  avatar?: string;
  role?: string;
}

// Type khusus untuk form
export type ProfileFormType = Omit<ProfileType, "avatar" | "role">;
