import { Navigate, Route, Routes } from 'react-router-dom';
import DashboardPage from '../features/applications/DashboardPage.jsx';
import AuthPage from '../features/auth/AuthPage.jsx';
import { GuestOnly, RequireAuth } from './routeGuards.jsx';

export default function App() {
  return (
    <Routes>
      <Route
        path="/"
        element={
          <RequireAuth>
            <DashboardPage />
          </RequireAuth>
        }
      />
      <Route
        path="/login"
        element={
          <GuestOnly>
            <AuthPage mode="login" />
          </GuestOnly>
        }
      />
      <Route
        path="/register"
        element={
          <GuestOnly>
            <AuthPage mode="register" />
          </GuestOnly>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
