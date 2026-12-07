import { z } from 'zod';

export const createPaymentSchema = z.object({
  amount: z.number().positive('Amount must be greater than zero'),
  currency: z.string().default('USD'),
  method: z.enum(['RAZORPAY_UPI', 'CARD', 'NET_BANKING', 'CASH_ON_DELIVERY']),
});

export const verifyPaymentSchema = z.object({
  paymentId: z.string().min(1),
  gatewayOrderId: z.string().min(1),
  gatewayPaymentId: z.string().min(1),
  gatewaySignature: z.string().min(1),
  simulateFailure: z.boolean().optional(),
});
