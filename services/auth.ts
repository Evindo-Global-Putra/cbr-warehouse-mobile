import { api } from "./api";

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface RegisterCredentials {
  username: string;
  email: string;
  password: string;
  fullName: string;
}

export interface ForgotPasswordCredentials {
  email: string;
}

export interface AuthResponse {
  token: string;
  user: {
    id: string;
    username: string;
    email: string;
    fullName: string;
    status?: string;
  };
}

export const authAPI = {
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    try {
      const response = await api.post<AuthResponse>("/auth/login", credentials);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || "Login failed");
    }
  },

  async register(credentials: RegisterCredentials): Promise<AuthResponse> {
    try {
      const response = await api.post<AuthResponse>("/auth/register", credentials);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || "Registration failed");
    }
  },

  async forgotPassword(credentials: ForgotPasswordCredentials): Promise<void> {
    try {
      await api.post("/auth/forgot-password", credentials);
    } catch (error: any) {
      throw new Error(error.response?.data?.message || "Failed to send reset email.");
    }
  },

  async logout(): Promise<void> {
    // Optionally call API to invalidate token
    // await api.post('/auth/logout');
  },

  async checkAuth(): Promise<boolean> {
    try {
      await api.get("/auth/me");
      return true;
    } catch (error) {
      return false;
    }
  },
};
