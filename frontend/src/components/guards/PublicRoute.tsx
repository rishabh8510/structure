import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '../../store/auth.store';

export function PublicRoute() {
  const { isAuthenticated, isLoading } = useAuthStore();

  if (isLoading) return null; // ← getMe complete hone tak ruko

  return isAuthenticated ? <Navigate to="/dashboard" replace /> : <Outlet />;
}