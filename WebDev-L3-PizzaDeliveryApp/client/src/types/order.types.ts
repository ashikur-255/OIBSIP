import type { CustomPizzaConfig, Pizza, PizzaSize } from './pizza.types';

export type OrderStatus =
  | 'ORDER_RECEIVED'
  | 'IN_KITCHEN'
  | 'SENT_TO_DELIVERY'
  | 'DELIVERED'
  | 'CANCELLED';

export interface CartItem {
  id: string;
  type: 'SIGNATURE' | 'CUSTOM';
  pizzaId?: string;
  pizza?: Pizza;
  customConfig?: CustomPizzaConfig;
  customSummary?: {
    baseName: string;
    sauceName: string;
    cheeseName: string;
    toppingNames: string[];
  };
  name: string;
  size: PizzaSize;
  unitPrice: number;
  quantity: number;
  artworkKey?: string;
  imageUrl?: string;
}

export interface DeliveryAddress {
  fullName: string;
  phone: string;
  street: string;
  apartment?: string;
  city: string;
  state: string;
  zipCode: string;
  deliveryInstructions?: string;
}

export interface OrderTimelineEntry {
  status: OrderStatus;
  timestamp: string;
  note?: string;
}

export interface OrderItemSnapshot {
  id: string;
  type: 'SIGNATURE' | 'CUSTOM';
  pizzaId?: string;
  name: string;
  size: PizzaSize;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  customConfig?: CustomPizzaConfig;
  customSummary?: {
    baseName: string;
    sauceName: string;
    cheeseName: string;
    toppingNames: string[];
  };
}

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  items: OrderItemSnapshot[];
  deliveryAddress: DeliveryAddress;
  subtotal: number;
  tax: number;
  deliveryFee: number;
  discount: number;
  totalAmount: number;
  promoCode?: string;
  status: OrderStatus;
  paymentId: string;
  paymentStatus: 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED';
  estimatedDeliveryMinutes: number;
  timeline: OrderTimelineEntry[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateOrderPayload {
  items: CartItem[];
  deliveryAddress: DeliveryAddress;
  promoCode?: string;
  paymentId: string;
}
