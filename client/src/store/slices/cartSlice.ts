import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { PROMO_CODES, STORAGE_KEYS } from '@/utils/constants';
import { storage } from '@/utils/storage';
import type { CartItem } from '@/types';

interface CartState {
  items: CartItem[];
  promoCode: string;
}

const initialState: CartState = {
  items: storage.get<CartItem[]>(STORAGE_KEYS.CART, []),
  promoCode: storage.get<string>(STORAGE_KEYS.PROMO, ''),
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCart(state, action: PayloadAction<CartItem>) {
      const incoming = action.payload;
      const existing = state.items.find(
        (item) =>
          item.type === incoming.type &&
          item.pizzaId === incoming.pizzaId &&
          item.size === incoming.size &&
          JSON.stringify(item.customConfig ?? null) ===
            JSON.stringify(incoming.customConfig ?? null)
      );
      if (existing) {
        existing.quantity += incoming.quantity;
      } else {
        state.items.push(incoming);
      }
      storage.set(STORAGE_KEYS.CART, state.items);
    },
    updateCartQuantity(state, action: PayloadAction<{ id: string; quantity: number }>) {
      const { id, quantity } = action.payload;
      if (quantity <= 0) {
        state.items = state.items.filter((i) => i.id !== id);
      } else {
        const target = state.items.find((i) => i.id === id);
        if (target) target.quantity = quantity;
      }
      storage.set(STORAGE_KEYS.CART, state.items);
    },
    removeFromCart(state, action: PayloadAction<string>) {
      state.items = state.items.filter((i) => i.id !== action.payload);
      storage.set(STORAGE_KEYS.CART, state.items);
    },
    applyPromoCode(state, action: PayloadAction<string>) {
      const code = action.payload.trim().toUpperCase();
      if (!code || PROMO_CODES[code]) {
        state.promoCode = code;
        storage.set(STORAGE_KEYS.PROMO, code);
      }
    },
    clearPromoCode(state) {
      state.promoCode = '';
      storage.remove(STORAGE_KEYS.PROMO);
    },
    clearCart(state) {
      state.items = [];
      state.promoCode = '';
      storage.remove(STORAGE_KEYS.CART);
      storage.remove(STORAGE_KEYS.PROMO);
    },
  },
});

export const {
  addToCart,
  updateCartQuantity,
  removeFromCart,
  applyPromoCode,
  clearPromoCode,
  clearCart,
} = cartSlice.actions;

export default cartSlice.reducer;
