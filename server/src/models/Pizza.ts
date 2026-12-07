import mongoose, { Schema, type Document } from 'mongoose';
import type { PizzaCategory } from '../types';

export interface IPizza extends Document {
  name: string;
  slug: string;
  description: string;
  category: PizzaCategory;
  basePrice: number;
  isVegetarian: boolean;
  isSpicy: boolean;
  isAvailable: boolean;
  rating: number;
  reviewCount: number;
  prepTimeMinutes: number;
  calories: number;
  tags: string[];
  defaultIngredients: {
    base: string;
    sauce: string;
    cheese: string;
    toppings: string[];
  };
  artworkKey: string;
  imageUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}

const PizzaSchema = new Schema<IPizza>(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    description: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ['CLASSIC', 'GOURMET', 'SPICY', 'VEGGIE', 'MEAT_LOVERS'],
      default: 'CLASSIC',
    },
    basePrice: { type: Number, required: true, min: 1 },
    isVegetarian: { type: Boolean, default: true },
    isSpicy: { type: Boolean, default: false },
    isAvailable: { type: Boolean, default: true },
    rating: { type: Number, default: 4.8, min: 0, max: 5 },
    reviewCount: { type: Number, default: 0, min: 0 },
    prepTimeMinutes: { type: Number, default: 18, min: 5 },
    calories: { type: Number, default: 800, min: 100 },
    tags: { type: [String], default: [] },
    defaultIngredients: {
      base: { type: String, default: 'Neapolitan Sourdough' },
      sauce: { type: String, default: 'San Marzano Marinara' },
      cheese: { type: String, default: 'Fior di Latte Mozzarella' },
      toppings: { type: [String], default: [] },
    },
    artworkKey: { type: String, default: 'margherita' },
    imageUrl: { type: String },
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

PizzaSchema.index({ category: 1, isAvailable: 1 });

export const Pizza = mongoose.model<IPizza>('Pizza', PizzaSchema);
