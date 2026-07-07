import { configureStore } from '@reduxjs/toolkit';
import moviesReducer   from '../features/movies/moviesSlice';
import activityReducer from '../features/activity/activitySlice';
import authReducer     from '../features/auth/authSlice';

export const store = configureStore({
  reducer: {
    movies:   moviesReducer,
    activity: activityReducer,
    auth:     authReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
