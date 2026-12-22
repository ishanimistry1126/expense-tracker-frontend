import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function RequireRole({ role }) {
  const { user } = useAuth();
  if (user?.role === role) return <Outlet />;
  return <Navigate to={user?.role === 'admin' ? '/admin/users' : '/'} replace />;
}
