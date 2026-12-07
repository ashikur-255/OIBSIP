import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '@/hooks';

export function GuestRoute() {
  const { isAuthenticated, isAdmin } = useAuth();

  if (isAuthenticated) {
    return <Navigate to={isAdmin ? '/admin/dashboard' : '/menu'} replace />;
  }

  return <Outlet />;
}
