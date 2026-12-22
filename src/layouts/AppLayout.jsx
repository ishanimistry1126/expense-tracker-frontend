import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { FiGrid, FiTrendingUp, FiTrendingDown, FiRepeat, FiPieChart, FiTarget, FiUser, FiSettings, FiLogOut, FiMenu, FiX, FiUsers } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';

const links = [
  ['/', 'Dashboard', FiGrid], ['/income', 'Income', FiTrendingUp], ['/expenses', 'Expenses', FiTrendingDown],
  ['/transactions', 'Transactions', FiRepeat], ['/budgets', 'Budgets', FiTarget],
  ['/reports', 'Reports', FiPieChart], ['/profile', 'Profile', FiUser], ['/settings', 'Settings', FiSettings]
];
const adminLinks = [
  ['/admin/users', 'User Management', FiUsers], ['/profile', 'Profile', FiUser], ['/settings', 'Settings', FiSettings]
];

export default function AppLayout() {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();
  const visibleLinks = user?.role === 'admin' ? adminLinks : links;
  const navigate = useNavigate();
  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <div className="app-shell">
      <aside className={open ? 'sidebar open' : 'sidebar'}>
        <div className="brand"><span className="brand-mark">ET</span><span>ExpenseTracker</span></div>
        <button className="sidebar-close" onClick={() => setOpen(false)} aria-label="Close menu"><FiX /></button>
        <nav>
          {visibleLinks.map(([path, label, Icon]) => (
            <NavLink key={path} to={path} end={path === '/'} onClick={() => setOpen(false)}>
              <Icon /><span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <button className="logout-link" onClick={handleLogout}><FiLogOut /><span>Logout</span></button>
      </aside>
      {open && <button className="overlay" onClick={() => setOpen(false)} aria-label="Close menu" />}
      <main className="main-area">
        <header className="topbar">
          <button className="menu-button" onClick={() => setOpen(true)} aria-label="Open menu"><FiMenu /></button>
          <div className="topbar-title">Personal Finance</div>
          <div className="avatar" title={user?.email}>{user?.name?.charAt(0)?.toUpperCase() || 'U'}</div>
        </header>
        <div className="page-content"><Outlet /></div>
      </main>
    </div>
  );
}
