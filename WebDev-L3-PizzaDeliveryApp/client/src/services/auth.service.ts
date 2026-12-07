import { apiClient } from './api';
import { mockBackend } from './mockBackend';
import { USE_MOCK_API } from '@/utils/constants';
import type {
  ApiResponse,
  AuthResponse,
  ForgotPasswordPayload,
  LoginPayload,
  RegisterPayload,
  ResetPasswordPayload,
  User,
} from '@/types';

export const authService = {
  async login(payload: LoginPayload): Promise<AuthResponse<User>> {
    if (USE_MOCK_API) {
      return mockBackend.loginUser(payload);
    }
    const res = await apiClient.post<ApiResponse<AuthResponse<User>>>('/auth/login', payload);
    return res.data.data;
  },

  async register(
    payload: RegisterPayload
  ): Promise<{ message: string; user: User; verificationToken?: string }> {
    if (USE_MOCK_API) {
      return mockBackend.registerUser(payload);
    }
    const res = await apiClient.post<ApiResponse<{ message: string; user: User }>>(
      '/auth/register',
      payload
    );
    return res.data.data;
  },

  async verifyEmail(token: string): Promise<{ message: string }> {
    if (USE_MOCK_API) {
      return mockBackend.verifyEmail(token);
    }
    const res = await apiClient.get<ApiResponse<{ message: string }>>(
      `/auth/verify-email/${encodeURIComponent(token)}`
    );
    return res.data.data;
  },

  async forgotPassword(
    payload: ForgotPasswordPayload
  ): Promise<{ message: string; resetToken?: string }> {
    if (USE_MOCK_API) {
      return mockBackend.forgotPassword(payload.email);
    }
    const res = await apiClient.post<ApiResponse<{ message: string }>>(
      '/auth/forgot-password',
      payload
    );
    return res.data.data;
  },

  async resetPassword(payload: ResetPasswordPayload): Promise<{ message: string }> {
    if (USE_MOCK_API) {
      return mockBackend.resetPassword(payload.token, payload.password);
    }
    const res = await apiClient.post<ApiResponse<{ message: string }>>(
      '/auth/reset-password',
      payload
    );
    return res.data.data;
  },

  async updateProfile(
    userId: string,
    updates: {
      name?: string;
      phone?: string;
      avatarUrl?: string;
      addresses?: User['addresses'];
    }
  ): Promise<User> {
    if (USE_MOCK_API) {
      return mockBackend.updateUserProfile(userId, updates);
    }
    const res = await apiClient.patch<ApiResponse<User>>('/auth/profile', updates);
    return res.data.data;
  },

  async googleLogin(payload: {
    credential?: string;
    email?: string;
    name?: string;
    avatarUrl?: string;
  }): Promise<AuthResponse<User>> {
    if (USE_MOCK_API) {
      return mockBackend.googleLoginUser(payload);
    }
    const res = await apiClient.post<ApiResponse<AuthResponse<User>>>('/auth/google', payload);
    return res.data.data;
  },
};
