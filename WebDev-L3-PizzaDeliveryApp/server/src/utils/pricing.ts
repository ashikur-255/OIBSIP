import type { PizzaSize } from '../types';

export const SIZE_MULTIPLIERS: Record<PizzaSize, number> = {
  SMALL: 0.85,
  MEDIUM: 1,
  LARGE: 1.25,
};

export const PROMO_CODES: Record<string, number> = {
  SLICE20: 0.2,
  FORNO10: 0.1,
  WELCOME15: 0.15,
};

export const TAX_RATE = 0.08;
export const DELIVERY_FEE = 3.99;
export const FREE_DELIVERY_THRESHOLD = 30;

export function calculateSizePrice(basePrice: number, size: PizzaSize): number {
  return Number((basePrice * (SIZE_MULTIPLIERS[size] ?? 1)).toFixed(2));
}

export function calculateOrderTotals(
  lineTotals: number[],
  promoCode?: string
): {
  subtotal: number;
  discount: number;
  tax: number;
  deliveryFee: number;
  totalAmount: number;
} {
  const subtotal = Number(lineTotals.reduce((acc, v) => acc + v, 0).toFixed(2));
  const normalizedCode = promoCode?.trim().toUpperCase();
  const discountRate = normalizedCode ? PROMO_CODES[normalizedCode] ?? 0 : 0;
  const discount = Number((subtotal * discountRate).toFixed(2));
  const discountedSubtotal = Math.max(0, subtotal - discount);
  const tax = Number((discountedSubtotal * TAX_RATE).toFixed(2));
  const deliveryFee =
    subtotal === 0 || discountedSubtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE;
  const totalAmount = Number((discountedSubtotal + tax + deliveryFee).toFixed(2));

  return { subtotal, discount, tax, deliveryFee, totalAmount };
}
