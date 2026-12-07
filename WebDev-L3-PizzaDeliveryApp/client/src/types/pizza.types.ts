export type PizzaSize = 'SMALL' | 'MEDIUM' | 'LARGE';

export type PizzaCategory = 'CLASSIC' | 'GOURMET' | 'SPICY' | 'VEGGIE' | 'MEAT_LOVERS';

export interface Pizza {
  id: string;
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
  createdAt: string;
}

export type IngredientCategory = 'BASE' | 'SAUCE' | 'CHEESE' | 'VEGGIE' | 'MEAT';

export interface BuilderIngredient {
  id: string;
  name: string;
  category: IngredientCategory;
  price: number;
  calories: number;
  description: string;
  isVegetarian: boolean;
  colorHex: string;
  accentHex?: string;
  stock: number;
  isAvailable: boolean;
}

export interface CustomPizzaConfig {
  size: PizzaSize;
  baseId: string;
  sauceId: string;
  cheeseId: string;
  veggieIds: string[];
  meatIds: string[];
  notes?: string;
}

export interface PizzaFormPayload {
  name: string;
  description: string;
  category: PizzaCategory;
  basePrice: number;
  isVegetarian: boolean;
  isSpicy: boolean;
  isAvailable: boolean;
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
}
