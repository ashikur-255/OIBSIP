import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

interface UiState {
  isCartOpen: boolean;
  isMobileNavOpen: boolean;
}

const initialState: UiState = {
  isCartOpen: false,
  isMobileNavOpen: false,
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    setCartOpen(state, action: PayloadAction<boolean>) {
      state.isCartOpen = action.payload;
    },
    toggleCart(state) {
      state.isCartOpen = !state.isCartOpen;
    },
    setMobileNavOpen(state, action: PayloadAction<boolean>) {
      state.isMobileNavOpen = action.payload;
    },
  },
});

export const { setCartOpen, toggleCart, setMobileNavOpen } = uiSlice.actions;
export default uiSlice.reducer;
