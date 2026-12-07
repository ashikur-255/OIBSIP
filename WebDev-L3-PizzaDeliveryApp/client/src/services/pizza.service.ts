import { apiClient } from './api';
import { mockBackend } from './mockBackend';
import { USE_MOCK_API } from '@/utils/constants';
import type { ApiResponse, BuilderIngredient, Pizza, PizzaFormPayload } from '@/types';

export const pizzaService = {
  async getAll(): Promise<Pizza[]> {
    if (USE_MOCK_API) {
      return mockBackend.getPizzas();
    }
    const res = await apiClient.get<ApiResponse<Pizza[]>>('/pizzas');
    return res.data.data;
  },

  async getBuilderIngredients(): Promise<BuilderIngredient[]> {
    if (USE_MOCK_API) {
      return mockBackend.getBuilderIngredients();
    }
    const res = await apiClient.get<ApiResponse<BuilderIngredient[]>>('/pizzas/ingredients');
    return res.data.data;
  },

  async create(payload: PizzaFormPayload): Promise<Pizza> {
    if (USE_MOCK_API) {
      return mockBackend.createPizza(payload);
    }
    const res = await apiClient.post<ApiResponse<Pizza>>('/pizzas', payload);
    return res.data.data;
  },

  async update(id: string, payload: Partial<PizzaFormPayload>): Promise<Pizza> {
    if (USE_MOCK_API) {
      return mockBackend.updatePizza(id, payload);
    }
    const res = await apiClient.patch<ApiResponse<Pizza>>(`/pizzas/${id}`, payload);
    return res.data.data;
  },

  async remove(id: string): Promise<void> {
    if (USE_MOCK_API) {
      return mockBackend.deletePizza(id);
    }
    await apiClient.delete(`/pizzas/${id}`);
  },
};
