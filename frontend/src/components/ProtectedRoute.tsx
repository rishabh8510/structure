import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '../store/auth.store';
import type { Role } from '../types';

interface Props {
  roles?: Role[];
}

export function ProtectedRoute({ roles }: Props) {
  const { isAuthenticated, isLoading, user } = useAuthStore();

  // getMe complete hone tak wait karo
  if (isLoading) return null;

  if (!isAuthenticated) return <Navigate to="/login" replace />;

  if (roles && user && !roles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}