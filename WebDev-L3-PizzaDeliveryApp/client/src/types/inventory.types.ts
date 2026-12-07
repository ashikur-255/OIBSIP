import type { IngredientCategory } from './pizza.types';

export interface InventoryItem {
  id: string;
  name: string;
  sku: string;
  category: IngredientCategory;
  stock: number;
  unit: string;
  threshold: number;
  unitCost: number;
  retailPrice: number;
  calories: number;
  isVegetarian: boolean;
  colorHex: string;
  accentHex?: string;
  description: string;
  lastRestockedAt: string;
  updatedAt: string;
}

export interface StockAlert {
  itemId: string;
  name: string;
  category: IngredientCategory;
  currentStock: number;
  threshold: number;
  severity: 'WARNING' | 'CRITICAL';
}

export interface UpdateInventoryPayload {
  stock?: number;
  threshold?: number;
  retailPrice?: number;
  delta?: number;
}

export interface CreateInventoryPayload {
  name: string;
  category: IngredientCategory;
  stock: number;
  unit: string;
  threshold: number;
  unitCost: number;
  retailPrice: number;
  calories: number;
  isVegetarian: boolean;
  colorHex: string;
  description: string;
}
