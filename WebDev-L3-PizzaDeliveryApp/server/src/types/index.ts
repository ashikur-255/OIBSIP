import type { Request } from 'express';

export type UserRole = 'user' | 'admin';

export interface JwtPayload {
  sub: string;
  email: string;
  role: UserRole;
  name: string;
}

export interface AuthenticatedRequest extends Request {
  actor?: JwtPayload;
}

export type PizzaSize = 'SMALL' | 'MEDIUM' | 'LARGE';
export type PizzaCategory = 'CLASSIC' | 'GOURMET' | 'SPICY' | 'VEGGIE' | 'MEAT_LOVERS';
export type IngredientCategory = 'BASE' | 'SAUCE' | 'CHEESE' | 'VEGGIE' | 'MEAT';
export type OrderStatus =
  | 'ORDER_RECEIVED'
  | 'IN_KITCHEN'
  | 'SENT_TO_DELIVERY'
  | 'DELIVERED'
  | 'CANCELLED';

export type PaymentMethod = 'RAZORPAY_UPI' | 'CARD' | 'NET_BANKING' | 'CASH_ON_DELIVERY';
export type PaymentStatus = 'CREATED' | 'AUTHORIZED' | 'CAPTURED' | 'FAILED' | 'REFUNDED';

export interface StockAlert {
  itemId: string;
  name: string;
  category: IngredientCategory;
  currentStock: number;
  threshold: number;
  severity: 'WARNING' | 'CRITICAL';
}
