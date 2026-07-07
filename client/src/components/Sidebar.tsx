import toast from 'react-hot-toast';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import { logout, selectUser } from '../features/auth/authSlice';

export type View = 'dashboard' | 'movies' | 'analytics' | 'activity' | 'settings';

interface SidebarProps {
  activeView: View;
  onNavigate: (view: View) => void;
}

const navItems: { id: View; label: string; icon: string }[] = [
  { id: 'dashboard', label: 'Dashboard',  icon: '⊟' },
  { id: 'movies',    label: 'Movies',     icon: '▣' },
  { id: 'analytics', label: 'Analytics',  icon: '≋' },
  { id: 'activity',  label: 'Activity',   icon: '◎' },
  { id: 'settings',  label: 'Settings',   icon: '⊕' },
];

export default function Sidebar({ activeView, onNavigate }: SidebarProps) {
  const dispatch = useAppDispatch();
  const user     = useAppSelector(selectUser);

  const handleLogout = () => {
    dispatch(logout());
    toast.success('Signed out successfully.');
  };

  const initials = user?.name
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2) ?? '?';

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="brand-logo">
          <div className="brand-icon">🎬</div>
          <span className="brand-name">MV</span>
        </div>
        <div className="brand-sub">MovieVault</div>
      </div>

      <nav className="sidebar-nav">
        <div className="nav-section-label">Main Menu</div>
        {navItems.map(item => (
          <button
            key={item.id}
            type="button"
            className={`nav-item${activeView === item.id ? ' active' : ''}`}
            onClick={() => onNavigate(item.id)}
            title={item.label}
          >
            <span className="nav-icon">{item.icon}</span>
            <span>{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="sidebar-footer">
        {/* User row */}
        <div className="sidebar-user">
          <div className="user-avatar" title={user?.email}>{initials}</div>
          <span className="user-name">{user?.name}</span>
        </div>

        {/* Logout */}
        <button type="button" className="logout-btn" onClick={handleLogout}>
          <span>↪</span>
          <span className="footer-text">Sign out</span>
        </button>

        <div className="footer-status" style={{ marginTop: 8 }}>
          <span className="footer-dot" />
          <span className="footer-text" style={{ opacity: 1, fontSize: '10px', color: 'var(--green)' }}>
            Connected
          </span>
        </div>
      </div>
    </aside>
  );
}
