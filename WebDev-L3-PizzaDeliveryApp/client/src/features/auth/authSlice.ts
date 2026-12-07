import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { adminAuthService, authService } from '@/services';
import { STORAGE_KEYS } from '@/utils/constants';
import { storage } from '@/utils/storage';
import type {
  Admin,
  AuthActor,
  ForgotPasswordPayload,
  LoginPayload,
  RegisterPayload,
  ResetPasswordPayload,
  User,
} from '@/types';

interface AuthState {
  actor: AuthActor | null;
  token: string | null;
  loading: boolean;
  error: string | null;
  notice: string | null;
  lastVerificationToken: string | null;
  lastResetToken: string | null;
}

const initialState: AuthState = {
  actor: storage.get<AuthActor | null>(STORAGE_KEYS.AUTH_ACTOR, null),
  token: storage.get<string | null>(STORAGE_KEYS.AUTH_TOKEN, null),
  loading: false,
  error: null,
  notice: null,
  lastVerificationToken: null,
  lastResetToken: null,
};

export const loginUserThunk = createAsyncThunk(
  'auth/loginUser',
  async (payload: LoginPayload, { rejectWithValue }) => {
    try {
      return await authService.login(payload);
    } catch (err) {
      return rejectWithValue((err as Error).message);
    }
  }
);

export const loginAdminThunk = createAsyncThunk(
  'auth/loginAdmin',
  async (payload: LoginPayload, { rejectWithValue }) => {
    try {
      return await adminAuthService.login(payload);
    } catch (err) {
      return rejectWithValue((err as Error).message);
    }
  }
);

export const registerUserThunk = createAsyncThunk(
  'auth/registerUser',
  async (payload: RegisterPayload, { rejectWithValue }) => {
    try {
      return await authService.register(payload);
    } catch (err) {
      return rejectWithValue((err as Error).message);
    }
  }
);

export const verifyEmailThunk = createAsyncThunk(
  'auth/verifyEmail',
  async (token: string, { rejectWithValue }) => {
    try {
      return await authService.verifyEmail(token);
    } catch (err) {
      return rejectWithValue((err as Error).message);
    }
  }
);

export const forgotPasswordThunk = createAsyncThunk(
  'auth/forgotPassword',
  async (payload: ForgotPasswordPayload, { rejectWithValue }) => {
    try {
      return await authService.forgotPassword(payload);
    } catch (err) {
      return rejectWithValue((err as Error).message);
    }
  }
);

export const resetPasswordThunk = createAsyncThunk(
  'auth/resetPassword',
  async (payload: ResetPasswordPayload, { rejectWithValue }) => {
    try {
      return await authService.resetPassword(payload);
    } catch (err) {
      return rejectWithValue((err as Error).message);
    }
  }
);

export const updateUserProfileThunk = createAsyncThunk(
  'auth/updateProfile',
  async (
    {
      userId,
      updates,
    }: {
      userId: string;
      updates: {
        name?: string;
        phone?: string;
        avatarUrl?: string;
        addresses?: User['addresses'];
      };
    },
    { rejectWithValue }
  ) => {
    try {
      return await authService.updateProfile(userId, updates);
    } catch (err) {
      return rejectWithValue((err as Error).message);
    }
  }
);

export const googleLoginUserThunk = createAsyncThunk(
  'auth/googleLoginUser',
  async (
    payload: { credential?: string; email?: string; name?: string; avatarUrl?: string },
    { rejectWithValue }
  ) => {
    try {
      return await authService.googleLogin(payload);
    } catch (err) {
      return rejectWithValue((err as Error).message);
    }
  }
);

export const googleLoginAdminThunk = createAsyncThunk(
  'auth/googleLoginAdmin',
  async (
    payload: { credential?: string; email?: string; name?: string; avatarUrl?: string },
    { rejectWithValue }
  ) => {
    try {
      return await adminAuthService.googleLogin(payload);
    } catch (err) {
      return rejectWithValue((err as Error).message);
    }
  }
);

function persistSession(actor: AuthActor, token: string) {
  storage.set(STORAGE_KEYS.AUTH_ACTOR, actor);
  storage.set(STORAGE_KEYS.AUTH_TOKEN, token);
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout(state) {
      state.actor = null;
      state.token = null;
      state.error = null;
      state.notice = null;
      storage.remove(STORAGE_KEYS.AUTH_ACTOR);
      storage.remove(STORAGE_KEYS.AUTH_TOKEN);
    },
    clearAuthMessages(state) {
      state.error = null;
      state.notice = null;
    },
    updateUserProfile(state, action: PayloadAction<Partial<User>>) {
      if (state.actor && state.actor.role === 'user') {
        state.actor = { ...state.actor, ...action.payload };
        storage.set(STORAGE_KEYS.AUTH_ACTOR, state.actor);
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUserThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUserThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.actor = action.payload.user;
        state.token = action.payload.token;
        persistSession(action.payload.user, action.payload.token);
      })
      .addCase(loginUserThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) ?? 'Sign in failed';
      })
      .addCase(loginAdminThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginAdminThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.actor = action.payload.user as Admin;
        state.token = action.payload.token;
        persistSession(action.payload.user, action.payload.token);
      })
      .addCase(loginAdminThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) ?? 'Admin sign in failed';
      })
      .addCase(registerUserThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.notice = null;
      })
      .addCase(registerUserThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.notice = action.payload.message;
        state.lastVerificationToken = action.payload.verificationToken ?? null;
      })
      .addCase(registerUserThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) ?? 'Registration failed';
      })
      .addCase(verifyEmailThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(verifyEmailThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.notice = action.payload.message;
        if (state.actor && state.actor.role === 'user') {
          state.actor = { ...state.actor, isVerified: true };
          storage.set(STORAGE_KEYS.AUTH_ACTOR, state.actor);
        }
      })
      .addCase(verifyEmailThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) ?? 'Verification failed';
      })
      .addCase(forgotPasswordThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(forgotPasswordThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.notice = action.payload.message;
        state.lastResetToken = action.payload.resetToken ?? null;
      })
      .addCase(forgotPasswordThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) ?? 'Request failed';
      })
      .addCase(resetPasswordThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(resetPasswordThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.notice = action.payload.message;
      })
      .addCase(resetPasswordThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) ?? 'Reset failed';
      })
      .addCase(updateUserProfileThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateUserProfileThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.actor = action.payload;
        storage.set(STORAGE_KEYS.AUTH_ACTOR, action.payload);
      })
      .addCase(updateUserProfileThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) ?? 'Could not update profile';
      })
      .addCase(googleLoginUserThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(googleLoginUserThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.actor = action.payload.user;
        state.token = action.payload.token;
        persistSession(action.payload.user, action.payload.token);
      })
      .addCase(googleLoginUserThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) ?? 'Google sign in failed';
      })
      .addCase(googleLoginAdminThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(googleLoginAdminThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.actor = action.payload.user as Admin;
        state.token = action.payload.token;
        persistSession(action.payload.user, action.payload.token);
      })
      .addCase(googleLoginAdminThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) ?? 'Admin Google sign in failed';
      });
  },
});

export const { logout, clearAuthMessages, updateUserProfile } = authSlice.actions;
export default authSlice.reducer;
