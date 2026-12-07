import mongoose, { Schema, type Document } from 'mongoose';
import type { OrderStatus, PizzaSize } from '../types';

export interface IOrderItemSnapshot {
  id: string;
  type: 'SIGNATURE' | 'CUSTOM';
  pizzaId?: string;
  name: string;
  size: PizzaSize;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  customConfig?: {
    size: PizzaSize;
    baseId: string;
    sauceId: string;
    cheeseId: string;
    veggieIds: string[];
    meatIds: string[];
    notes?: string;
  };
  customSummary?: {
    baseName: string;
    sauceName: string;
    cheeseName: string;
    toppingNames: string[];
  };
}

export interface IOrderTimelineEntry {
  status: OrderStatus;
  timestamp: Date;
  note?: string;
}

export interface IOrder extends Document {
  orderNumber: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  items: IOrderItemSnapshot[];
  deliveryAddress: {
    fullName: string;
    phone: string;
    street: string;
    apartment?: string;
    city: string;
    state: string;
    zipCode: string;
    deliveryInstructions?: string;
  };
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
  timeline: IOrderTimelineEntry[];
  deductedIngredients?: { ingredientId: string; quantity: number }[];
  createdAt: Date;
  updatedAt: Date;
}

const OrderItemSchema = new Schema<IOrderItemSnapshot>(
  {
    id: { type: String, required: true },
    type: { type: String, enum: ['SIGNATURE', 'CUSTOM'], required: true },
    pizzaId: { type: String },
    name: { type: String, required: true },
    size: { type: String, enum: ['SMALL', 'MEDIUM', 'LARGE'], required: true },
    quantity: { type: Number, required: true, min: 1 },
    unitPrice: { type: Number, required: true, min: 0 },
    totalPrice: { type: Number, required: true, min: 0 },
    customConfig: {
      size: { type: String, enum: ['SMALL', 'MEDIUM', 'LARGE'] },
      baseId: String,
      sauceId: String,
      cheeseId: String,
      veggieIds: [String],
      meatIds: [String],
      notes: String,
    },
    customSummary: {
      baseName: String,
      sauceName: String,
      cheeseName: String,
      toppingNames: [String],
    },
  },
  { _id: false }
);

const TimelineSchema = new Schema<IOrderTimelineEntry>(
  {
    status: {
      type: String,
      enum: ['ORDER_RECEIVED', 'IN_KITCHEN', 'SENT_TO_DELIVERY', 'DELIVERED', 'CANCELLED'],
      required: true,
    },
    timestamp: { type: Date, default: Date.now },
    note: { type: String },
  },
  { _id: false }
);

const OrderSchema = new Schema<IOrder>(
  {
    orderNumber: { type: String, required: true, unique: true },
    userId: { type: String, required: true, index: true },
    customerName: { type: String, required: true, trim: true },
    customerEmail: { type: String, required: true, trim: true },
    items: { type: [OrderItemSchema], required: true },
    deliveryAddress: {
      fullName: { type: String, required: true },
      phone: { type: String, required: true },
      street: { type: String, required: true },
      apartment: { type: String },
      city: { type: String, required: true },
      state: { type: String, required: true },
      zipCode: { type: String, required: true },
      deliveryInstructions: { type: String },
    },
    subtotal: { type: Number, required: true },
    tax: { type: Number, required: true },
    deliveryFee: { type: Number, required: true },
    discount: { type: Number, default: 0 },
    totalAmount: { type: Number, required: true },
    promoCode: { type: String },
    status: {
      type: String,
      enum: ['ORDER_RECEIVED', 'IN_KITCHEN', 'SENT_TO_DELIVERY', 'DELIVERED', 'CANCELLED'],
      default: 'ORDER_RECEIVED',
      index: true,
    },
    paymentId: { type: String, required: true },
    paymentStatus: {
      type: String,
      enum: ['PENDING', 'PAID', 'FAILED', 'REFUNDED'],
      default: 'PAID',
    },
    estimatedDeliveryMinutes: { type: Number, default: 28 },
    timeline: { type: [TimelineSchema], default: [] },
    deductedIngredients: {
      type: [
        {
          ingredientId: { type: String, required: true },
          quantity: { type: Number, required: true, min: 1 },
        },
      ],
      default: [],
      _id: false,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret: Record<string, unknown>) {
        ret.id = String(ret._id);
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

OrderSchema.index({ createdAt: -1 });

export const Order = mongoose.model<IOrder>('Order', OrderSchema);
