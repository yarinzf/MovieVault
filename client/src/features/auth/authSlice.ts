import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import type { RootState } from '../../app/store';
import { authApi } from './authApi';
import type { AuthUser, AuthState } from './authTypes';

const TOKEN_KEY = 'mcc_token';

function extractMessage(err: unknown, fallback: string): string {
  if (typeof err === 'string') return err;
  if (err && typeof err === 'object') {
    const e = err as Record<string, unknown>;
    const res = e['response'] as Record<string, unknown> | undefined;
    const data = res?.['data'] as Record<string, unknown> | undefined;
    if (typeof data?.['message'] === 'string') return data['message'];
    if (typeof e['message'] === 'string') return e['message'];
  }
  return fallback;
}

// Read stored token once at module load so we can initialize state and show a
// loading splash instead of briefly flashing the login page.
const storedToken = localStorage.getItem(TOKEN_KEY) ?? null;

const initialState: AuthState = {
  user:    null,
  token:   storedToken,
  loading: storedToken !== null, // start loading if we have a token to verify
  error:   null,
};

// ── Thunks ────────────────────────────────────────────────────────────────────

// Called once on App mount. Reads the stored token from state, calls /me to
// verify it, and either restores the session or clears the bad token.
export const bootstrapAuth = createAsyncThunk(
  'auth/bootstrap',
  async (_, { getState, rejectWithValue }) => {
    const { token } = (getState() as RootState).auth;
    if (!token) return null as AuthUser | null;
    try {
      const user = await authApi.me(token);
      return user as AuthUser | null;
    } catch {
      localStorage.removeItem(TOKEN_KEY);
      return rejectWithValue('Session expired. Please sign in again.');
    }
  },
);

export const registerUser = createAsyncThunk(
  'auth/register',
  async (
    args: { name: string; email: string; password: string },
    { rejectWithValue },
  ) => {
    try {
      const result = await authApi.register(args.name, args.email, args.password);
      localStorage.setItem(TOKEN_KEY, result.token);
      return result;
    } catch (err) {
      return rejectWithValue(extractMessage(err, 'Registration failed.'));
    }
  },
);

export const loginUser = createAsyncThunk(
  'auth/login',
  async (args: { email: string; password: string }, { rejectWithValue }) => {
    try {
      const result = await authApi.login(args.email, args.password);
      localStorage.setItem(TOKEN_KEY, result.token);
      return result;
    } catch (err) {
      return rejectWithValue(extractMessage(err, 'Login failed.'));
    }
  },
);

// ── Slice ──────────────────────────────────────────────────────────────────────

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout(state) {
      state.user  = null;
      state.token = null;
      state.error = null;
      localStorage.removeItem(TOKEN_KEY);
    },
  },
  extraReducers: (builder) => {
    // bootstrap
    builder
      .addCase(bootstrapAuth.pending, (state) => {
        if (state.token) state.loading = true;
      })
      .addCase(bootstrapAuth.fulfilled, (state, action) => {
        state.loading = false;
        state.user    = action.payload;
      })
      .addCase(bootstrapAuth.rejected, (state) => {
        state.loading = false;
        state.user    = null;
        state.token   = null;
      });

    // register
    builder
      .addCase(registerUser.pending, (state) => {
        state.loading = true;
        state.error   = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user    = action.payload.user;
        state.token   = action.payload.token;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.loading = false;
        state.error   = (action.payload as string) ?? 'Registration failed.';
      });

    // login
    builder
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error   = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user    = action.payload.user;
        state.token   = action.payload.token;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error   = (action.payload as string) ?? 'Login failed.';
      });
  },
});

export const { logout } = authSlice.actions;
export default authSlice.reducer;

export const selectUser        = (state: RootState) => state.auth.user;
export const selectToken       = (state: RootState) => state.auth.token;
export const selectAuthLoading = (state: RootState) => state.auth.loading;
export const selectAuthError   = (state: RootState) => state.auth.error;
