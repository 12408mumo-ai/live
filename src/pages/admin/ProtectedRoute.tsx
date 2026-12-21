import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../lib/auth';
import { FullPageSpinner } from '../../components/ui';

export default function ProtectedRoute() {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <FullPageSpinner label="Unlocking your dashboard…" />;
  if (!user) return <Navigate to="/admin" replace state={{ from: location.pathname }} />;
  return <Outlet />;
}
