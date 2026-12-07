import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { username, role, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <div className="topbar-left">
          <span className="brand">Task Manager</span>
          <nav className="nav-links" aria-label="Primary">
            <NavLink
              to="/tasks"
              className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
            >
              Tasks
            </NavLink>
            {isAdmin && (
              <NavLink
                to="/admin"
                className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
              >
                Users
              </NavLink>
            )}
          </nav>
        </div>

        <div className="user-controls">
          <span className="user-info">
            Signed in as <strong>{username}</strong>
            {role && <span className="role-tag">{role}</span>}
          </span>
          <button type="button" className="btn-secondary" onClick={handleLogout}>
            Log out
          </button>
        </div>
      </div>
    </header>
  );
}
