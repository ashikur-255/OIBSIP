import { apiClient } from './api';
import { mockBackend } from './mockBackend';
import { USE_MOCK_API } from '@/utils/constants';
import type {
  ApiResponse,
  CreatePaymentPayload,
  PaymentIntent,
  PaymentRecord,
  VerifyPaymentPayload,
} from '@/types';

export const paymentService = {
  async createIntent(payload: CreatePaymentPayload, userId: string): Promise<PaymentIntent> {
    if (USE_MOCK_API) {
      return mockBackend.createPaymentIntent(payload, userId);
    }
    const res = await apiClient.post<ApiResponse<PaymentIntent>>('/payments/create-order', payload);
    return res.data.data;
  },

  async verifyPayment(payload: VerifyPaymentPayload): Promise<PaymentRecord> {
    if (USE_MOCK_API) {
      return mockBackend.verifyPayment(payload);
    }
    const res = await apiClient.post<ApiResponse<PaymentRecord>>('/payments/verify', payload);
    return res.data.data;
  },
};
