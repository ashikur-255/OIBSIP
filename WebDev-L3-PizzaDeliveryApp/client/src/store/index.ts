import { configureStore } from '@reduxjs/toolkit';
import { useDispatch, useSelector, type TypedUseSelectorHook } from 'react-redux';
import authReducer from '@/features/auth/authSlice';
import pizzaReducer from '@/features/pizza/pizzaSlice';
import ordersReducer from '@/features/orders/orderSlice';
import paymentsReducer from '@/features/payments/paymentSlice';
import inventoryReducer from '@/features/inventory/inventorySlice';
import cartReducer from './slices/cartSlice';
import uiReducer from './slices/uiSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    pizza: pizzaReducer,
    orders: ordersReducer,
    payments: paymentsReducer,
    inventory: inventoryReducer,
    cart: cartReducer,
    ui: uiReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export const useAppDispatch: () => AppDispatch = useDispatch;
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;
