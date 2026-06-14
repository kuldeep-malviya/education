import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { PageLoader } from './PageLoader';

export const ProtectedRoute = ({ roles, children }) => {
  const { user, status } = useAuth();
  const location = useLocation();

  if (status === 'idle') return <PageLoader />;
  if (!user) {
    return (
      <Navigate
        to={`/login?from=${encodeURIComponent(location.pathname + location.search)}`}
        replace
      />
    );
  }
  if (roles && !roles.includes(user.role)) {
    return <Navigate to="/dashboard" replace />;
  }
  return children || <Outlet />;
};
