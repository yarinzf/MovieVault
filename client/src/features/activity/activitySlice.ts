import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import type { RootState } from '../../app/store';
import { activityApi } from './activityApi';
import type { ActivityItem, ActivityDraft } from './activityApi';

export type { ActivityItem, ActivityDraft } from './activityApi';

interface ActivityState {
  items:   ActivityItem[];
  loading: boolean;
  error:   string | null;
}

const initialState: ActivityState = {
  items:   [],
  loading: false,
  error:   null,
};

export const fetchActivity = createAsyncThunk(
  'activity/fetch',
  () => activityApi.list(),
);

export const createActivity = createAsyncThunk(
  'activity/create',
  (draft: ActivityDraft) => activityApi.create(draft),
);

const activitySlice = createSlice({
  name: 'activity',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchActivity.pending, (state) => {
        state.loading = true;
        state.error   = null;
      })
      .addCase(fetchActivity.fulfilled, (state, action) => {
        state.loading = false;
        state.items   = action.payload;
      })
      .addCase(fetchActivity.rejected, (state, action) => {
        state.loading = false;
        state.error   = action.error.message ?? 'Failed to load activity';
      })
      .addCase(createActivity.fulfilled, (state, action) => {
        state.items.unshift(action.payload);
        if (state.items.length > 50) state.items.length = 50;
      });
  },
});

export default activitySlice.reducer;

export const selectActivity        = (state: RootState) => state.activity.items;
export const selectActivityLoading = (state: RootState) => state.activity.loading;
export const selectActivityError   = (state: RootState) => state.activity.error;
