import { z } from 'zod';

const sizeEnum = z.enum(['SMALL', 'MEDIUM', 'LARGE']);

export const createOrderSchema = z.object({
  items: z
    .array(
      z.object({
        id: z.string(),
        type: z.enum(['SIGNATURE', 'CUSTOM']),
        pizzaId: z.string().optional(),
        name: z.string(),
        size: sizeEnum,
        unitPrice: z.number().nonnegative(),
        quantity: z.number().int().min(1),
        customConfig: z
          .object({
            size: sizeEnum,
            baseId: z.string(),
            sauceId: z.string(),
            cheeseId: z.string(),
            veggieIds: z.array(z.string()),
            meatIds: z.array(z.string()),
            notes: z.string().optional(),
          })
          .optional(),
        customSummary: z
          .object({
            baseName: z.string(),
            sauceName: z.string(),
            cheeseName: z.string(),
            toppingNames: z.array(z.string()),
          })
          .optional(),
      })
    )
    .min(1, 'Cart cannot be empty'),
  deliveryAddress: z.object({
    fullName: z.string().min(2),
    phone: z.string().min(7),
    street: z.string().min(3),
    apartment: z.string().optional(),
    city: z.string().min(2),
    state: z.string().min(2),
    zipCode: z.string().min(3),
    deliveryInstructions: z.string().optional(),
  }),
  promoCode: z.string().optional(),
  paymentId: z.string().min(1, 'Payment ID is required'),
});

export const updateOrderStatusSchema = z.object({
  status: z.enum([
    'ORDER_RECEIVED',
    'IN_KITCHEN',
    'SENT_TO_DELIVERY',
    'DELIVERED',
    'CANCELLED',
  ]),
  note: z.string().optional(),
});
