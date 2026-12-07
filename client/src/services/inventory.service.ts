import { apiClient } from './api';
import { mockBackend } from './mockBackend';
import { USE_MOCK_API } from '@/utils/constants';
import type {
  ApiResponse,
  CreateInventoryPayload,
  InventoryItem,
  StockAlert,
  UpdateInventoryPayload,
} from '@/types';

export const inventoryService = {
  async getAll(): Promise<{ items: InventoryItem[]; alerts: StockAlert[] }> {
    if (USE_MOCK_API) {
      return mockBackend.getInventory();
    }
    const res = await apiClient.get<ApiResponse<{ items: InventoryItem[]; alerts: StockAlert[] }>>(
      '/inventory'
    );
    return res.data.data;
  },

  async updateItem(
    id: string,
    payload: UpdateInventoryPayload
  ): Promise<{ item: InventoryItem; alerts: StockAlert[] }> {
    if (USE_MOCK_API) {
      return mockBackend.updateInventoryItem(id, payload);
    }
    const res = await apiClient.patch<ApiResponse<{ item: InventoryItem; alerts: StockAlert[] }>>(
      `/inventory/${id}`,
      payload
    );
    return res.data.data;
  },

  async createItem(
    payload: CreateInventoryPayload
  ): Promise<{ item: InventoryItem; alerts: StockAlert[] }> {
    if (USE_MOCK_API) {
      return mockBackend.createInventoryItem(payload);
    }
    const res = await apiClient.post<ApiResponse<{ item: InventoryItem; alerts: StockAlert[] }>>(
      '/inventory',
      payload
    );
    return res.data.data;
  },
};
