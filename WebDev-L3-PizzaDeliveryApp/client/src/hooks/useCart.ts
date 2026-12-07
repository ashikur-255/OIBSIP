import { useMemo } from 'react';
import { useAppDispatch, useAppSelector } from '@/store';
import {
  addToCart,
  applyPromoCode,
  clearCart,
  clearPromoCode,
  removeFromCart,
  updateCartQuantity,
} from '@/store/slices/cartSlice';
import { setCartOpen, toggleCart } from '@/store/slices/uiSlice';
import { calculateCartTotals } from '@/utils/currency';
import type { CartItem } from '@/types';

export function useCart() {
  const dispatch = useAppDispatch();
  const { items, promoCode } = useAppSelector((s) => s.cart);
  const isCartOpen = useAppSelector((s) => s.ui.isCartOpen);

  const itemCount = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const totals = useMemo(() => calculateCartTotals(items, promoCode), [items, promoCode]);

  return {
    items,
    promoCode,
    itemCount,
    totals,
    isCartOpen,
    openCart: () => dispatch(setCartOpen(true)),
    closeCart: () => dispatch(setCartOpen(false)),
    toggleCart: () => dispatch(toggleCart()),
    addItem: (item: CartItem) => dispatch(addToCart(item)),
    updateQuantity: (id: string, quantity: number) =>
      dispatch(updateCartQuantity({ id, quantity })),
    removeItem: (id: string) => dispatch(removeFromCart(id)),
    applyPromo: (code: string) => dispatch(applyPromoCode(code)),
    removePromo: () => dispatch(clearPromoCode()),
    clear: () => dispatch(clearCart()),
  };
}
