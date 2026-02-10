import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

interface AuthState {
  isAuthenticated: boolean;
  token: string | null;
  user: {
    id: string;
    username: string;
    email: string;
    fullName: string;
    status?: string;
  } | null;
  justLoggedIn: boolean;
  isFirstLogin: boolean;
  login: (
    token: string,
    user: { id: string; username: string; email: string; fullName: string; status?: string }
  ) => void;
  updateUser: (user: Partial<AuthState['user']>) => void;
  logout: () => void;
  clearJustLoggedIn: () => void;
  markNotFirstLogin: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      isAuthenticated: false,
      token: null,
      user: null,
      justLoggedIn: false,
      isFirstLogin: true, // Default to true for new users
      login: (token, user) => set({ isAuthenticated: true, token, user, justLoggedIn: true }),
      updateUser: (user) => set((state) => ({ 
        user: state.user ? { ...state.user, ...user } : null 
      })),
      logout: () => set({ isAuthenticated: false, token: null, user: null, justLoggedIn: false }),
      clearJustLoggedIn: () => set({ justLoggedIn: false }),
      markNotFirstLogin: () => set({ isFirstLogin: false }),
    }),
    {
      name: "auth-storage",
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
