import { Inventory, type IInventory } from '../models/Inventory';
import { Pizza } from '../models/Pizza';
import { AppError } from '../utils/appError';
import type { IngredientCategory, PizzaCategory } from '../types';

function toBuilderIngredient(item: IInventory) {
  return {
    id: item.id,
    name: item.name,
    category: item.category,
    price: item.retailPrice,
    calories: item.calories,
    description: item.description,
    isVegetarian: item.isVegetarian,
    colorHex: item.colorHex,
    accentHex: item.accentHex,
    stock: item.stock,
    isAvailable: item.stock > 0,
  };
}

export const pizzaService = {
  async getAllPizzas(filters?: { category?: PizzaCategory; availableOnly?: boolean }) {
    const query: Record<string, unknown> = {};
    if (filters?.category) query.category = filters.category;
    if (filters?.availableOnly) query.isAvailable = true;

    const pizzas = await Pizza.find(query).sort({ createdAt: -1 });
    return pizzas.map((p) => p.toJSON());
  },

  async getPizzaById(id: string) {
    const pizza = await Pizza.findById(id);
    if (!pizza) throw new AppError('Pizza not found', 404);
    return pizza.toJSON();
  },

  async getBuilderIngredients(category?: IngredientCategory) {
    const query = category ? { category } : {};
    const items = await Inventory.find(query).sort({ category: 1, name: 1 });
    return items.map(toBuilderIngredient);
  },

  async createPizza(payload: {
    name: string;
    description: string;
    category: PizzaCategory;
    basePrice: number;
    isVegetarian: boolean;
    isSpicy: boolean;
    isAvailable: boolean;
    prepTimeMinutes: number;
    calories: number;
    tags: string[];
    defaultIngredients: {
      base: string;
      sauce: string;
      cheese: string;
      toppings: string[];
    };
    artworkKey: string;
  }) {
    const baseSlug = payload.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const slug = `${baseSlug}-${Date.now().toString(36)}`;

    const created = await Pizza.create({
      ...payload,
      slug,
    });

    // Replenish matching base/sauce/cheese stock when admin adds a new pizza product
    const ingredientNames = [
      payload.defaultIngredients.base,
      payload.defaultIngredients.sauce,
      payload.defaultIngredients.cheese,
    ].filter(Boolean);

    if (ingredientNames.length > 0) {
      await Inventory.updateMany(
        { name: { $in: ingredientNames } },
        { $inc: { stock: 20 }, $set: { lastRestockedAt: new Date() } }
      );
    }

    return created.toJSON();
  },

  async updatePizza(id: string, payload: Record<string, unknown>) {
    const updated = await Pizza.findByIdAndUpdate(id, payload, {
      new: true,
      runValidators: true,
    });
    if (!updated) throw new AppError('Pizza not found', 404);
    return updated.toJSON();
  },

  async deletePizza(id: string) {
    const deleted = await Pizza.findByIdAndDelete(id);
    if (!deleted) throw new AppError('Pizza not found', 404);
  },
};
