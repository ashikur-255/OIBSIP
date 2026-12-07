import { z } from 'zod';

export const createInventorySchema = z.object({
  name: z.string().min(2),
  category: z.enum(['BASE', 'SAUCE', 'CHEESE', 'VEGGIE', 'MEAT']),
  stock: z.number().int().min(0),
  unit: z.string().min(1).default('portions'),
  threshold: z.number().int().min(1).default(20),
  unitCost: z.number().nonnegative().default(0.75),
  retailPrice: z.number().nonnegative(),
  calories: z.number().int().nonnegative().default(45),
  isVegetarian: z.boolean().default(true),
  colorHex: z.string().default('#EA580C'),
  description: z.string().default('Freshly stocked ingredient.'),
});

export const updateInventorySchema = z.object({
  stock: z.number().int().min(0).optional(),
  threshold: z.number().int().min(1).optional(),
  retailPrice: z.number().nonnegative().optional(),
  delta: z.number().int().optional(),
});
