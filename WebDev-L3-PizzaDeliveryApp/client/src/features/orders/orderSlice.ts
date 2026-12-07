import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { orderService, socketService } from '@/services';
import type { CreateOrderPayload, Order, OrderStatus } from '@/types';

interface OrdersState {
  myOrders: Order[];
  allOrders: Order[];
  activeOrder: Order | null;
  loading: boolean;
  error: string | null;
}

const initialState: OrdersState = {
  myOrders: [],
  allOrders: [],
  activeOrder: null,
  loading: false,
  error: null,
};

export const createOrderThunk = createAsyncThunk(
  'orders/create',
  async (
    {
      payload,
      actor,
    }: {
      payload: CreateOrderPayload;
      actor: { id: string; name: string; email: string };
    },
    { rejectWithValue }
  ) => {
    try {
      const result = await orderService.createOrder(payload, actor);
      socketService.emitLocal('order:created', result.order);
      if (result.alerts.length > 0) {
        socketService.emitLocal('inventory:lowStock', result.alerts);
      }
      return result.order;
    } catch (err) {
      return rejectWithValue((err as Error).message);
    }
  }
);

export const fetchMyOrdersThunk = createAsyncThunk(
  'orders/fetchMyOrders',
  async (userId: string, { rejectWithValue }) => {
    try {
      return await orderService.getMyOrders(userId);
    } catch (err) {
      return rejectWithValue((err as Error).message);
    }
  }
);

export const fetchOrderByIdThunk = createAsyncThunk(
  'orders/fetchById',
  async (orderId: string, { rejectWithValue }) => {
    try {
      return await orderService.getOrderById(orderId);
    } catch (err) {
      return rejectWithValue((err as Error).message);
    }
  }
);

export const fetchAllOrdersThunk = createAsyncThunk(
  'orders/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      return await orderService.getAllOrders();
    } catch (err) {
      return rejectWithValue((err as Error).message);
    }
  }
);

export const updateOrderStatusThunk = createAsyncThunk(
  'orders/updateStatus',
  async (
    { orderId, status, note }: { orderId: string; status: OrderStatus; note?: string },
    { rejectWithValue }
  ) => {
    try {
      const updated = await orderService.updateOrderStatus(orderId, status, note);
      socketService.emitLocal('order:statusUpdated', updated);
      return updated;
    } catch (err) {
      return rejectWithValue((err as Error).message);
    }
  }
);

export const cancelOrderThunk = createAsyncThunk(
  'orders/cancel',
  async (
    { orderId, reason }: { orderId: string; reason?: string },
    { rejectWithValue }
  ) => {
    try {
      const cancelled = await orderService.cancelOrder(orderId, reason);
      socketService.emitLocal('order:statusUpdated', cancelled);
      return cancelled;
    } catch (err) {
      return rejectWithValue((err as Error).message);
    }
  }
);

function upsertOrderInList(list: Order[], order: Order): Order[] {
  const idx = list.findIndex((o) => o.id === order.id);
  if (idx === -1) return [order, ...list];
  const next = [...list];
  next[idx] = order;
  return next;
}

const orderSlice = createSlice({
  name: 'orders',
  initialState,
  reducers: {
    applySocketOrderUpdate(state, action: PayloadAction<Order>) {
      const updated = action.payload;
      state.myOrders = state.myOrders.map((o) => (o.id === updated.id ? updated : o));
      state.allOrders = upsertOrderInList(state.allOrders, updated);
      if (state.activeOrder?.id === updated.id) {
        state.activeOrder = updated;
      }
    },
    applySocketOrderCreated(state, action: PayloadAction<Order>) {
      const created = action.payload;
      state.allOrders = upsertOrderInList(state.allOrders, created);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(createOrderThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createOrderThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.myOrders.unshift(action.payload);
        state.allOrders.unshift(action.payload);
        state.activeOrder = action.payload;
      })
      .addCase(createOrderThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) ?? 'Failed to place order';
      })
      .addCase(fetchMyOrdersThunk.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchMyOrdersThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.myOrders = action.payload;
      })
      .addCase(fetchMyOrdersThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) ?? 'Failed to load orders';
      })
      .addCase(fetchOrderByIdThunk.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchOrderByIdThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.activeOrder = action.payload;
      })
      .addCase(fetchOrderByIdThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) ?? 'Order not found';
      })
      .addCase(fetchAllOrdersThunk.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchAllOrdersThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.allOrders = action.payload;
      })
      .addCase(updateOrderStatusThunk.fulfilled, (state, action) => {
        state.myOrders = state.myOrders.map((o) =>
          o.id === action.payload.id ? action.payload : o
        );
        state.allOrders = upsertOrderInList(state.allOrders, action.payload);
        if (state.activeOrder?.id === action.payload.id) {
          state.activeOrder = action.payload;
        }
      })
      .addCase(cancelOrderThunk.fulfilled, (state, action) => {
        state.myOrders = state.myOrders.map((o) =>
          o.id === action.payload.id ? action.payload : o
        );
        state.allOrders = upsertOrderInList(state.allOrders, action.payload);
        if (state.activeOrder?.id === action.payload.id) {
          state.activeOrder = action.payload;
        }
      });
  },
});

export const { applySocketOrderUpdate, applySocketOrderCreated } = orderSlice.actions;
export default orderSlice.reducer;
