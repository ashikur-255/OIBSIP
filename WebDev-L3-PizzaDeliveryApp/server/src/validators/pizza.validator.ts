import { z } from 'zod';

export const pizzaFormSchema = z.object({
  name: z.string().min(2),
  description: z.string().min(5),
  category: z.enum(['CLASSIC', 'GOURMET', 'SPICY', 'VEGGIE', 'MEAT_LOVERS']),
  basePrice: z.number().positive(),
  isVegetarian: z.boolean(),
  isSpicy: z.boolean(),
  isAvailable: z.boolean().default(true),
  prepTimeMinutes: z.number().int().min(5).default(18),
  calories: z.number().int().min(100).default(800),
  tags: z.array(z.string()).default([]),
  defaultIngredients: z.object({
    base: z.string(),
    sauce: z.string(),
    cheese: z.string(),
    toppings: z.array(z.string()),
  }),
  artworkKey: z.string().default('margherita'),
  imageUrl: z.string().optional(),
});

export const pizzaUpdateSchema = pizzaFormSchema.partial();
