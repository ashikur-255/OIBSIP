import { apiClient } from './api';
import { mockBackend } from './mockBackend';
import { USE_MOCK_API } from '@/utils/constants';
import type { Admin, ApiResponse, AuthResponse, LoginPayload } from '@/types';

export const adminAuthService = {
  async login(payload: LoginPayload): Promise<AuthResponse<Admin>> {
    if (USE_MOCK_API) {
      return mockBackend.loginAdmin(payload);
    }
    const res = await apiClient.post<ApiResponse<AuthResponse<Admin>>>(
      '/admin/auth/login',
      payload
    );
    return res.data.data;
  },
};
