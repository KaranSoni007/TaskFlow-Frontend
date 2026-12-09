import { CheckSquare, LogOut, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar({ activeView, onChangeView }) {
  const { user, logout } = useAuth();

  const roleBadgeClass =
    user.user_role === 'superadmin'
      ? 'badge-superadmin'
      : user.user_role === 'admin'
        ? 'badge-admin'
        : 'badge-user';

  const initials = user.user_name ? user.user_name.slice(0, 2).toUpperCase() : 'U';

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <div className="brand">
          <div className="brand-icon">
            <CheckSquare size={18} />
          </div>
          <span>TaskFlow</span>
        </div>

        <nav className="nav-tabs" aria-label="Main navigation">
          <button
            type="button"
            className={`nav-tab ${activeView === 'tasks' ? 'active' : ''}`}
            onClick={() => onChangeView('tasks')}
          >
            <CheckSquare size={16} />
            <span>My Tasks</span>
          </button>

          {user.user_role === 'superadmin' && (
            <button
              type="button"
              className={`nav-tab ${activeView === 'admin' ? 'active' : ''}`}
              onClick={() => onChangeView('admin')}
            >
              <ShieldCheck size={16} />
              <span>Admin Requests</span>
            </button>
          )}
        </nav>

        <div className="nav-user">
          <div className="user-chip">
            <div className="user-avatar">{initials}</div>
            <span className="user-name">{user.user_name}</span>
            <span className={`badge ${roleBadgeClass}`}>{user.user_role}</span>
          </div>

          <button type="button" className="btn btn-ghost" onClick={logout} title="Sign out">
            <LogOut size={16} />
            <span>Sign out</span>
          </button>
        </div>
      </div>
    </header>
  );
}
