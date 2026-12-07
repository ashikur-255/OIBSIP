import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { inventoryService } from '@/services';
import type {
  CreateInventoryPayload,
  InventoryItem,
  StockAlert,
  UpdateInventoryPayload,
} from '@/types';

interface InventoryState {
  items: InventoryItem[];
  alerts: StockAlert[];
  loading: boolean;
  error: string | null;
}

const initialState: InventoryState = {
  items: [],
  alerts: [],
  loading: false,
  error: null,
};

export const fetchInventoryThunk = createAsyncThunk(
  'inventory/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      return await inventoryService.getAll();
    } catch (err) {
      return rejectWithValue((err as Error).message);
    }
  }
);

export const updateInventoryItemThunk = createAsyncThunk(
  'inventory/updateItem',
  async (
    { id, payload }: { id: string; payload: UpdateInventoryPayload },
    { rejectWithValue }
  ) => {
    try {
      return await inventoryService.updateItem(id, payload);
    } catch (err) {
      return rejectWithValue((err as Error).message);
    }
  }
);

export const createInventoryItemThunk = createAsyncThunk(
  'inventory/createItem',
  async (payload: CreateInventoryPayload, { rejectWithValue }) => {
    try {
      return await inventoryService.createItem(payload);
    } catch (err) {
      return rejectWithValue((err as Error).message);
    }
  }
);

const inventorySlice = createSlice({
  name: 'inventory',
  initialState,
  reducers: {
    setStockAlerts(state, action: PayloadAction<StockAlert[]>) {
      state.alerts = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchInventoryThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchInventoryThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload.items;
        state.alerts = action.payload.alerts;
      })
      .addCase(fetchInventoryThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) ?? 'Could not load inventory';
      })
      .addCase(updateInventoryItemThunk.fulfilled, (state, action) => {
        const idx = state.items.findIndex((i) => i.id === action.payload.item.id);
        if (idx !== -1) state.items[idx] = action.payload.item;
        state.alerts = action.payload.alerts;
      })
      .addCase(createInventoryItemThunk.fulfilled, (state, action) => {
        state.items.unshift(action.payload.item);
        state.alerts = action.payload.alerts;
      });
  },
});

export const { setStockAlerts } = inventorySlice.actions;
export default inventorySlice.reducer;
