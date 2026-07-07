import { useEffect, useState } from 'react';
import Sidebar, { type View } from './components/Sidebar';
import DashboardView from './pages/DashboardView';
import MoviesPage    from './pages/MoviesPage';
import AnalyticsView from './pages/AnalyticsView';
import ActivityView  from './pages/ActivityView';
import SettingsView  from './pages/SettingsView';
import AuthPage      from './pages/AuthPage';
import { useAppDispatch, useAppSelector } from './app/hooks';
import { fetchMovies } from './features/movies/moviesSlice';
import { fetchActivity } from './features/activity/activitySlice';
import {
  bootstrapAuth,
  selectUser,
  selectAuthLoading,
} from './features/auth/authSlice';

export default function App() {
  const dispatch    = useAppDispatch();
  const user        = useAppSelector(selectUser);
  const authLoading = useAppSelector(selectAuthLoading);
  const [view, setView] = useState<View>('dashboard');

  // Verify any stored token once on mount; sets user or clears bad token.
  useEffect(() => {
    dispatch(bootstrapAuth());
  }, [dispatch]);

  // Fetch movies and activity whenever the user session becomes active.
  useEffect(() => {
    if (user) {
      dispatch(fetchMovies());
      dispatch(fetchActivity());
    }
  }, [user, dispatch]);

  // Splash screen while we're verifying a stored token.
  if (authLoading && !user) {
    return (
      <div className="auth-splash">
        <span className="spinner" />
        <span>Restoring session…</span>
      </div>
    );
  }

  // Auth wall: show login/register if not authenticated.
  if (!user) {
    return <AuthPage />;
  }

  // Full app shell once authenticated.
  return (
    <div className="app-shell">
      <Sidebar activeView={view} onNavigate={setView} />
      <main className="main-content">
        {view === 'dashboard' && <DashboardView />}
        {view === 'movies'    && <MoviesPage />}
        {view === 'analytics' && <AnalyticsView />}
        {view === 'activity'  && <ActivityView />}
        {view === 'settings'  && <SettingsView />}
      </main>
    </div>
  );
}
