import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { paymentService } from '@/services';
import type {
  CreatePaymentPayload,
  PaymentIntent,
  PaymentRecord,
  VerifyPaymentPayload,
} from '@/types';

interface PaymentState {
  currentIntent: PaymentIntent | null;
  lastPayment: PaymentRecord | null;
  processing: boolean;
  error: string | null;
}

const initialState: PaymentState = {
  currentIntent: null,
  lastPayment: null,
  processing: false,
  error: null,
};

export const createPaymentIntentThunk = createAsyncThunk(
  'payments/createIntent',
  async (
    { payload, userId }: { payload: CreatePaymentPayload; userId: string },
    { rejectWithValue }
  ) => {
    try {
      return await paymentService.createIntent(payload, userId);
    } catch (err) {
      return rejectWithValue((err as Error).message);
    }
  }
);

export const verifyPaymentThunk = createAsyncThunk(
  'payments/verify',
  async (payload: VerifyPaymentPayload, { rejectWithValue }) => {
    try {
      return await paymentService.verifyPayment(payload);
    } catch (err) {
      return rejectWithValue((err as Error).message);
    }
  }
);

const paymentSlice = createSlice({
  name: 'payments',
  initialState,
  reducers: {
    resetPaymentState(state) {
      state.currentIntent = null;
      state.processing = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(createPaymentIntentThunk.pending, (state) => {
        state.processing = true;
        state.error = null;
      })
      .addCase(createPaymentIntentThunk.fulfilled, (state, action) => {
        state.processing = false;
        state.currentIntent = action.payload;
      })
      .addCase(createPaymentIntentThunk.rejected, (state, action) => {
        state.processing = false;
        state.error = (action.payload as string) ?? 'Could not initiate payment';
      })
      .addCase(verifyPaymentThunk.pending, (state) => {
        state.processing = true;
        state.error = null;
      })
      .addCase(verifyPaymentThunk.fulfilled, (state, action) => {
        state.processing = false;
        state.lastPayment = action.payload;
      })
      .addCase(verifyPaymentThunk.rejected, (state, action) => {
        state.processing = false;
        state.error = (action.payload as string) ?? 'Payment verification failed';
      });
  },
});

export const { resetPaymentState } = paymentSlice.actions;
export default paymentSlice.reducer;
