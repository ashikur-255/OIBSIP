import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { pizzaService } from '@/services';
import type {
  BuilderIngredient,
  CustomPizzaConfig,
  Pizza,
  PizzaFormPayload,
  PizzaSize,
} from '@/types';

interface PizzaState {
  pizzas: Pizza[];
  ingredients: BuilderIngredient[];
  loading: boolean;
  error: string | null;
  builder: CustomPizzaConfig;
}

const initialBuilder: CustomPizzaConfig = {
  size: 'MEDIUM',
  baseId: 'ing-base-neapolitan',
  sauceId: 'ing-sauce-marinara',
  cheeseId: 'ing-cheese-fior',
  veggieIds: ['ing-veg-basil'],
  meatIds: [],
  notes: '',
};

const initialState: PizzaState = {
  pizzas: [],
  ingredients: [],
  loading: false,
  error: null,
  builder: initialBuilder,
};

export const fetchPizzasThunk = createAsyncThunk(
  'pizza/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      return await pizzaService.getAll();
    } catch (err) {
      return rejectWithValue((err as Error).message);
    }
  }
);

export const fetchBuilderIngredientsThunk = createAsyncThunk(
  'pizza/fetchIngredients',
  async (_, { rejectWithValue }) => {
    try {
      return await pizzaService.getBuilderIngredients();
    } catch (err) {
      return rejectWithValue((err as Error).message);
    }
  }
);

export const createPizzaThunk = createAsyncThunk(
  'pizza/create',
  async (payload: PizzaFormPayload, { rejectWithValue }) => {
    try {
      return await pizzaService.create(payload);
    } catch (err) {
      return rejectWithValue((err as Error).message);
    }
  }
);

export const updatePizzaThunk = createAsyncThunk(
  'pizza/update',
  async (
    { id, payload }: { id: string; payload: Partial<PizzaFormPayload> },
    { rejectWithValue }
  ) => {
    try {
      return await pizzaService.update(id, payload);
    } catch (err) {
      return rejectWithValue((err as Error).message);
    }
  }
);

export const deletePizzaThunk = createAsyncThunk(
  'pizza/delete',
  async (id: string, { rejectWithValue }) => {
    try {
      await pizzaService.remove(id);
      return id;
    } catch (err) {
      return rejectWithValue((err as Error).message);
    }
  }
);

const pizzaSlice = createSlice({
  name: 'pizza',
  initialState,
  reducers: {
    setBuilderSize(state, action: PayloadAction<PizzaSize>) {
      state.builder.size = action.payload;
    },
    setBuilderBase(state, action: PayloadAction<string>) {
      state.builder.baseId = action.payload;
    },
    setBuilderSauce(state, action: PayloadAction<string>) {
      state.builder.sauceId = action.payload;
    },
    setBuilderCheese(state, action: PayloadAction<string>) {
      state.builder.cheeseId = action.payload;
    },
    toggleBuilderVeggie(state, action: PayloadAction<string>) {
      const id = action.payload;
      if (state.builder.veggieIds.includes(id)) {
        state.builder.veggieIds = state.builder.veggieIds.filter((v) => v !== id);
      } else {
        state.builder.veggieIds.push(id);
      }
    },
    toggleBuilderMeat(state, action: PayloadAction<string>) {
      const id = action.payload;
      if (state.builder.meatIds.includes(id)) {
        state.builder.meatIds = state.builder.meatIds.filter((m) => m !== id);
      } else {
        state.builder.meatIds.push(id);
      }
    },
    setBuilderNotes(state, action: PayloadAction<string>) {
      state.builder.notes = action.payload;
    },
    resetBuilder(state) {
      state.builder = initialBuilder;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchPizzasThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPizzasThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.pizzas = action.payload;
      })
      .addCase(fetchPizzasThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) ?? 'Could not load pizzas';
      })
      .addCase(fetchBuilderIngredientsThunk.fulfilled, (state, action) => {
        state.ingredients = action.payload;
        const validIds = new Set(action.payload.map((i) => i.id));
        if (!validIds.has(state.builder.baseId)) {
          state.builder.baseId =
            action.payload.find((i) => i.category === 'BASE' && i.stock > 0)?.id ?? '';
        }
        if (!validIds.has(state.builder.sauceId)) {
          state.builder.sauceId =
            action.payload.find((i) => i.category === 'SAUCE' && i.stock > 0)?.id ?? '';
        }
        if (!validIds.has(state.builder.cheeseId)) {
          state.builder.cheeseId =
            action.payload.find((i) => i.category === 'CHEESE' && i.stock > 0)?.id ?? '';
        }
        state.builder.veggieIds = state.builder.veggieIds.filter((id) => validIds.has(id));
        state.builder.meatIds = state.builder.meatIds.filter((id) => validIds.has(id));
      })
      .addCase(createPizzaThunk.fulfilled, (state, action) => {
        state.pizzas.unshift(action.payload);
      })
      .addCase(updatePizzaThunk.fulfilled, (state, action) => {
        const idx = state.pizzas.findIndex((p) => p.id === action.payload.id);
        if (idx !== -1) state.pizzas[idx] = action.payload;
      })
      .addCase(deletePizzaThunk.fulfilled, (state, action) => {
        state.pizzas = state.pizzas.filter((p) => p.id !== action.payload);
      });
  },
});

export const {
  setBuilderSize,
  setBuilderBase,
  setBuilderSauce,
  setBuilderCheese,
  toggleBuilderVeggie,
  toggleBuilderMeat,
  setBuilderNotes,
  resetBuilder,
} = pizzaSlice.actions;

export default pizzaSlice.reducer;
