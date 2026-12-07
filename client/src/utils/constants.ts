import type { OrderStatus, PizzaCategory, PizzaSize } from '@/types';

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:5000/api/v1';

export const SOCKET_URL = import.meta.env.VITE_SOCKET_URL ?? 'http://localhost:5000';

export const USE_MOCK_API =
  (import.meta.env.VITE_USE_MOCK_API ?? 'true').toLowerCase() !== 'false';

export const STORAGE_KEYS = {
  AUTH_TOKEN: 'forno_auth_token',
  AUTH_ACTOR: 'forno_auth_actor',
  CART: 'forno_cart_items',
  PROMO: 'forno_cart_promo',
  THEME: 'forno_theme_mode',
  MOCK_DB: 'forno_mock_db_v1',
} as const;

export const SIZE_MULTIPLIERS: Record<PizzaSize, number> = {
  SMALL: 0.85,
  MEDIUM: 1,
  LARGE: 1.25,
};

export const SIZE_LABELS: Record<PizzaSize, { label: string; inches: string; serves: string }> = {
  SMALL: { label: 'Small', inches: '10"', serves: '1–2' },
  MEDIUM: { label: 'Medium', inches: '12"', serves: '2–3' },
  LARGE: { label: 'Large', inches: '14"', serves: '3–4' },
};

export const CATEGORY_LABELS: Record<PizzaCategory, string> = {
  CLASSIC: 'Classic',
  GOURMET: 'Chef Gourmet',
  SPICY: 'Fiery & Spicy',
  VEGGIE: 'Garden Veggie',
  MEAT_LOVERS: 'Meat Lovers',
};

export const ORDER_STATUS_FLOW: {
  status: OrderStatus;
  label: string;
  description: string;
}[] = [
  {
    status: 'ORDER_RECEIVED',
    label: 'Order Received',
    description: 'Ticket confirmed and queued at the dough bench.',
  },
  {
    status: 'IN_KITCHEN',
    label: 'In the Kitchen',
    description: 'Hand-stretched, topped fresh, and firing in our stone oven.',
  },
  {
    status: 'SENT_TO_DELIVERY',
    label: 'Sent to Delivery',
    description: 'Boxed piping hot and on the road with our courier.',
  },
  {
    status: 'DELIVERED',
    label: 'Delivered',
    description: 'Arrived at your doorstep. Buon appetito!',
  },
];

export const TAX_RATE = 0.08;
export const DELIVERY_FEE = 3.99;
export const FREE_DELIVERY_THRESHOLD = 30;
export const LOW_STOCK_DEFAULT_THRESHOLD = 20;

export const PROMO_CODES: Record<string, number> = {
  SLICE20: 0.2,
  FORNO10: 0.1,
  WELCOME15: 0.15,
};
