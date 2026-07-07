import { useState } from 'react';
import toast from 'react-hot-toast';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import { selectMovies } from '../features/movies/moviesSlice';
import { selectUser, logout } from '../features/auth/authSlice';

export default function SettingsView() {
  const dispatch = useAppDispatch();
  const movies   = useAppSelector(selectMovies);
  const user     = useAppSelector(selectUser);
  const [techOpen, setTechOpen] = useState(false);

  const handleLogout = () => {
    dispatch(logout());
    toast.success('Signed out successfully.');
  };

  const joinedDate = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })
    : '—';

  return (
    <div className="page">
      <header className="page-header">
        <div className="view-eyebrow">Configuration</div>
        <h1>Settings</h1>
        <p>Manage your account and view system status information.</p>
      </header>

      <div className="settings-grid">

        {/* ── Section 1: Account ─────────────────────────────── */}
        <div className="settings-panel full">
          <div className="panel-header">
            <span className="panel-title">Account</span>
            <span className="badge-online">Authenticated</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 24, flexWrap: 'wrap' }}>
            <div style={{ flex: 1, minWidth: 200 }}>
              <div className="settings-row">
                <span className="settings-key">Name</span>
                <span className="settings-val">{user?.name ?? '—'}</span>
              </div>
              <div className="settings-row">
                <span className="settings-key">Email</span>
                <span className="settings-val">{user?.email ?? '—'}</span>
              </div>
              <div className="settings-row">
                <span className="settings-key">Account ID</span>
                <span className="settings-val" style={{ fontFamily: 'monospace', fontSize: 11, opacity: 0.7 }}>
                  {user?._id ?? '—'}
                </span>
              </div>
              <div className="settings-row">
                <span className="settings-key">Member Since</span>
                <span className="settings-val">{joinedDate}</span>
              </div>
              <div className="settings-row">
                <span className="settings-key">Auth Method</span>
                <span className="settings-val">JWT Bearer Token · 7-day session</span>
              </div>
            </div>
            <div>
              <button type="button" className="logout-btn-settings" onClick={handleLogout}>
                ↪ Sign Out
              </button>
            </div>
          </div>
        </div>

        {/* ── Section 2: System Status ───────────────────────── */}
        <div className="settings-panel full">
          <div className="panel-header">
            <span className="panel-title">System Status</span>
          </div>
          <div className="sys-status-grid">
            <div className="sys-status-card sys-status-ok">
              <div className="sys-status-indicator" />
              <div>
                <div className="sys-status-label">API</div>
                <div className="sys-status-value">Connected</div>
              </div>
            </div>
            <div className="sys-status-card sys-status-ok">
              <div className="sys-status-indicator" />
              <div>
                <div className="sys-status-label">Database</div>
                <div className="sys-status-value">MongoDB Online</div>
              </div>
            </div>
            <div className="sys-status-card sys-status-ok">
              <div className="sys-status-indicator" />
              <div>
                <div className="sys-status-label">Redux Store</div>
                <div className="sys-status-value">Healthy</div>
              </div>
            </div>
            <div className="sys-status-card sys-status-ok">
              <div className="sys-status-indicator" />
              <div>
                <div className="sys-status-label">Records Loaded</div>
                <div className="sys-status-value">{movies.length} {movies.length === 1 ? 'movie' : 'movies'}</div>
              </div>
            </div>
            <div className="sys-status-card sys-status-ok">
              <div className="sys-status-indicator" />
              <div>
                <div className="sys-status-label">Persistence</div>
                <div className="sys-status-value">MongoDB · Full CRUD</div>
              </div>
            </div>
          </div>
        </div>

        {/* ── Technical Overview (collapsible) ───────────────── */}
        <div className="settings-panel full">
          <button
            type="button"
            className="tech-overview-toggle"
            onClick={() => setTechOpen(prev => !prev)}
            aria-expanded={techOpen}
          >
            <span className="panel-title">Technical Overview</span>
            <span className="tech-overview-chevron">{techOpen ? '▲' : '▼'}</span>
          </button>

          {techOpen && (
            <div className="tech-overview-body">
              <div className="settings-row">
                <span className="settings-key">Application</span>
                <span className="settings-val">MovieVault · v1.0.0</span>
              </div>
              <div className="settings-row">
                <span className="settings-key">Environment</span>
                <span className="settings-val">Development</span>
              </div>
              <div className="settings-row">
                <span className="settings-key">Frontend</span>
                <span className="settings-val">React 18 + TypeScript + Vite</span>
              </div>
              <div className="settings-row">
                <span className="settings-key">State</span>
                <span className="settings-val">Redux Toolkit</span>
              </div>
              <div className="settings-row">
                <span className="settings-key">Backend</span>
                <span className="settings-val">Node.js + Express + TypeScript</span>
              </div>
              <div className="settings-row">
                <span className="settings-key">Database</span>
                <span className="settings-val">MongoDB + Mongoose</span>
              </div>
              <div className="settings-row">
                <span className="settings-key">HTTP</span>
                <span className="settings-val">Axios</span>
              </div>
              <div className="settings-row">
                <span className="settings-key">Build Tool</span>
                <span className="settings-val">Vite</span>
              </div>
              <div className="settings-row">
                <span className="settings-key">API Base</span>
                <span className="settings-val"><code>/api/movies</code></span>
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
