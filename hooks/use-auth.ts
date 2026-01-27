import {
  authAPI,
  ForgotPasswordCredentials,
  LoginCredentials,
  RegisterCredentials,
} from "@/services/auth";
import { useMutation } from "@tanstack/react-query";

export const authKeys = {
  all: ["auth"] as const,
  login: () => [...authKeys.all, "login"] as const,
  register: () => [...authKeys.all, "register"] as const,
  forgotPassword: () => [...authKeys.all, "forgotPassword"] as const,
  resetPassword: () => [...authKeys.all, "resetPassword"] as const,
};

export function useLogin() {
  return useMutation({
    mutationFn: async (credentials: LoginCredentials) => {
      return await authAPI.login(credentials);
    },
  });
}

export function useRegister() {
  return useMutation({
    mutationFn: async (credentials: RegisterCredentials) => {
      return await authAPI.register(credentials);
    },
  });
}

export function useForgotPassword() {
  return useMutation({
    mutationFn: async (credentials: ForgotPasswordCredentials) => {
      return await authAPI.forgotPassword(credentials);
    },
  });
}

