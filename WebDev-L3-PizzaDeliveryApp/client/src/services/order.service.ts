import { apiClient } from './api';
import { mockBackend } from './mockBackend';
import { USE_MOCK_API } from '@/utils/constants';
import type {
  ApiResponse,
  CreateOrderPayload,
  Order,
  OrderStatus,
  StockAlert,
} from '@/types';

export const orderService = {
  async createOrder(
    payload: CreateOrderPayload,
    actor: { id: string; name: string; email: string }
  ): Promise<{ order: Order; alerts: StockAlert[] }> {
    if (USE_MOCK_API) {
      return mockBackend.createOrder(payload, actor);
    }
    const res = await apiClient.post<ApiResponse<{ order: Order; alerts: StockAlert[] }>>(
      '/orders',
      payload
    );
    return res.data.data;
  },

  async getMyOrders(userId: string): Promise<Order[]> {
    if (USE_MOCK_API) {
      return mockBackend.getMyOrders(userId);
    }
    const res = await apiClient.get<ApiResponse<Order[]>>('/orders/my-orders');
    return res.data.data;
  },

  async getOrderById(orderId: string): Promise<Order> {
    if (USE_MOCK_API) {
      return mockBackend.getOrderById(orderId);
    }
    const res = await apiClient.get<ApiResponse<Order>>(`/orders/${orderId}`);
    return res.data.data;
  },

  async getAllOrders(): Promise<Order[]> {
    if (USE_MOCK_API) {
      return mockBackend.getAllOrders();
    }
    const res = await apiClient.get<ApiResponse<Order[]>>('/orders');
    return res.data.data;
  },

  async updateOrderStatus(
    orderId: string,
    status: OrderStatus,
    note?: string
  ): Promise<Order> {
    if (USE_MOCK_API) {
      return mockBackend.updateOrderStatus(orderId, status, note);
    }
    const res = await apiClient.patch<ApiResponse<Order>>(`/orders/${orderId}/status`, {
      status,
      note,
    });
    return res.data.data;
  },

  async cancelOrder(orderId: string, reason?: string): Promise<Order> {
    if (USE_MOCK_API) {
      return mockBackend.cancelOrder(orderId, reason);
    }
    const res = await apiClient.post<ApiResponse<Order>>(`/orders/${orderId}/cancel`, {
      reason,
    });
    return res.data.data;
  },
};
