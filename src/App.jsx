import { Navigate, Route, Routes } from 'react-router-dom';
import AppLayout from './layouts/AppLayout';
import ProtectedRoute from './components/ProtectedRoute';
import RequireRole from './components/RequireRole';
import { Login, Register } from './pages/AuthPages';
import Dashboard from './pages/Dashboard';
import Transactions from './pages/Transactions';
import Budgets from './pages/Budgets';
import Reports from './pages/Reports';
import Profile from './pages/Profile';
import Settings from './pages/Settings';
import AdminUsers from './pages/AdminUsers';
import { useAuth } from './context/AuthContext';

export default function App() {
  const { user } = useAuth();
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route element={<RequireRole role="user" />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/income" element={<Transactions fixedType="income" />} />
            <Route path="/expenses" element={<Transactions fixedType="expense" />} />
            <Route path="/transactions" element={<Transactions />} />
            <Route path="/budgets" element={<Budgets />} />
            <Route path="/reports" element={<Reports />} />
          </Route>
          <Route element={<RequireRole role="admin" />}>
            <Route path="/admin/users" element={<AdminUsers />} />
          </Route>
          <Route path="/profile" element={<Profile />} />
          <Route path="/settings" element={<Settings />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to={user?.role === 'admin' ? '/admin/users' : '/'} replace />} />
    </Routes>
  );
}
