import { Inventory, type IInventory } from '../models/Inventory';
import { env } from '../config/env';
import { AppError } from '../utils/appError';
import { emitLowStockAlerts } from '../sockets';
import type { IngredientCategory, StockAlert } from '../types';

export function buildLowStockAlerts(items: IInventory[]): StockAlert[] {
  return items
    .filter((item) => item.stock < (item.threshold ?? env.LOW_STOCK_THRESHOLD_DEFAULT))
    .map((item) => ({
      itemId: item.id,
      name: item.name,
      category: item.category,
      currentStock: item.stock,
      threshold: item.threshold,
      severity: item.stock <= Math.floor(item.threshold / 2) ? 'CRITICAL' : 'WARNING',
    }));
}

export const inventoryService = {
  async getAll() {
    const items = await Inventory.find().sort({ category: 1, name: 1 });
    return {
      items: items.map((i) => i.toJSON()),
      alerts: buildLowStockAlerts(items),
    };
  },

  async updateItem(
    id: string,
    payload: { stock?: number; threshold?: number; retailPrice?: number; delta?: number }
  ) {
    const item = await Inventory.findById(id);
    if (!item) throw new AppError('Inventory item not found', 404);

    if (typeof payload.delta === 'number') {
      item.stock = Math.max(0, item.stock + payload.delta);
      if (payload.delta > 0) item.lastRestockedAt = new Date();
    }
    if (typeof payload.stock === 'number') {
      if (payload.stock > item.stock) item.lastRestockedAt = new Date();
      item.stock = Math.max(0, payload.stock);
    }
    if (typeof payload.threshold === 'number') {
      item.threshold = Math.max(1, payload.threshold);
    }
    if (typeof payload.retailPrice === 'number') {
      item.retailPrice = Math.max(0, payload.retailPrice);
    }

    await item.save();

    const allItems = await Inventory.find();
    const alerts = buildLowStockAlerts(allItems);
    emitLowStockAlerts(alerts);

    return {
      item: item.toJSON(),
      alerts,
    };
  },

  async createItem(payload: {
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
  }) {
    const sku = `${payload.category.slice(0, 3)}-${Math.floor(100 + Math.random() * 900)}-${Date.now()
      .toString(36)
      .slice(-3)
      .toUpperCase()}`;

    const created = await Inventory.create({
      ...payload,
      sku,
    });

    const allItems = await Inventory.find();
    const alerts = buildLowStockAlerts(allItems);
    emitLowStockAlerts(alerts);

    return {
      item: created.toJSON(),
      alerts,
    };
  },

  async getLowStockAlerts(): Promise<StockAlert[]> {
    const allItems = await Inventory.find();
    return buildLowStockAlerts(allItems);
  },
};
