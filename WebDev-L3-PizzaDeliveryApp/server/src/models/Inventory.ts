import mongoose, { Schema, type Document } from 'mongoose';
import type { IngredientCategory } from '../types';

export interface IInventory extends Document {
  name: string;
  sku: string;
  category: IngredientCategory;
  stock: number;
  unit: string;
  threshold: number;
  unitCost: number;
  retailPrice: number;
  calories: number;
  isVegetarian: boolean;
  colorHex: string;
  accentHex?: string;
  description: string;
  lastRestockedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const InventorySchema = new Schema<IInventory>(
  {
    name: { type: String, required: true, trim: true },
    sku: { type: String, required: true, unique: true, uppercase: true, trim: true },
    category: {
      type: String,
      enum: ['BASE', 'SAUCE', 'CHEESE', 'VEGGIE', 'MEAT'],
      required: true,
    },
    stock: { type: Number, required: true, min: 0, default: 0 },
    unit: { type: String, required: true, default: 'portions' },
    threshold: { type: Number, required: true, min: 1, default: 20 },
    unitCost: { type: Number, required: true, min: 0, default: 0.75 },
    retailPrice: { type: Number, required: true, min: 0, default: 1.5 },
    calories: { type: Number, required: true, min: 0, default: 50 },
    isVegetarian: { type: Boolean, default: true },
    colorHex: { type: String, required: true, default: '#EA580C' },
    accentHex: { type: String },
    description: { type: String, required: true, trim: true },
    lastRestockedAt: { type: Date, default: Date.now },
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

InventorySchema.index({ category: 1, stock: 1 });

export const Inventory = mongoose.model<IInventory>('Inventory', InventorySchema);
