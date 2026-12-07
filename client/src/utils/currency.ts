import { DELIVERY_FEE, FREE_DELIVERY_THRESHOLD, PROMO_CODES, SIZE_MULTIPLIERS, TAX_RATE } from './constants';
import type { CartItem, PizzaSize } from '@/types';

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function getPriceForSize(basePrice: number, size: PizzaSize): number {
  const multiplier = SIZE_MULTIPLIERS[size] ?? 1;
  return Number((basePrice * multiplier).toFixed(2));
}

export interface CartTotals {
  subtotal: number;
  discount: number;
  tax: number;
  deliveryFee: number;
  total: number;
  freeDeliveryRemaining: number;
}

export function calculateCartTotals(items: CartItem[], promoCode?: string): CartTotals {
  const subtotal = Number(
    items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0).toFixed(2)
  );

  const normalizedPromo = promoCode?.trim().toUpperCase();
  const discountRate = normalizedPromo ? PROMO_CODES[normalizedPromo] ?? 0 : 0;
  const discount = Number((subtotal * discountRate).toFixed(2));

  const discountedSubtotal = Math.max(0, subtotal - discount);
  const tax = Number((discountedSubtotal * TAX_RATE).toFixed(2));
  const deliveryFee =
    items.length === 0 || discountedSubtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE;
  const total = Number((discountedSubtotal + tax + deliveryFee).toFixed(2));
  const freeDeliveryRemaining = Math.max(0, Number((FREE_DELIVERY_THRESHOLD - discountedSubtotal).toFixed(2)));

  return {
    subtotal,
    discount,
    tax,
    deliveryFee,
    total,
    freeDeliveryRemaining,
  };
}
