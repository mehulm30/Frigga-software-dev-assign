import { Navigate } from 'react-router-dom';
import Logo from '../components/ui/Logo.jsx';
import { useAuth } from '../features/auth/AuthContext.jsx';

function FullPageLoading() {
  return (
    <div className="full-page-loading" aria-busy="true">
      <Logo />
      <span className="spinner spinner-dark" aria-hidden="true" />
    </div>
  );
}

/** Only for logged-in users; others are sent to /login. */
export function RequireAuth({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <FullPageLoading />;
  return user ? children : <Navigate to="/login" replace />;
}

/** Only for logged-out users (login/register); others are sent to the dashboard. */
export function GuestOnly({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <FullPageLoading />;
  return user ? <Navigate to="/" replace /> : children;
}
