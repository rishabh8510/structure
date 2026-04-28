import { Routes, Route, Navigate } from 'react-router-dom';
import { useEffect } from 'react';
import { authStore, useAuthStore } from './store/auth.store';
import { AuthService } from './services/auth.service';

import { ProtectedRoute }    from './components/guards/ProtectedRoute';
import { PublicRoute }       from './components/guards/PublicRoute';
import { AdminRoute }        from './components/guards/AdminRoute';
import { DashboardLayout }   from './components/layout/DashboardLayout';

import { LoginPage }          from './pages/LoginPage';
import { RegisterPage }       from './pages/RegisterPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { ResetPasswordPage }  from './pages/ResetPasswordPage';
import { DashboardPage }      from './pages/DashboardPage';
import { UsersPage }          from './pages/UsersPage';
import { ProfilePage }        from './pages/ProfilePage';
import { ChangePasswordPage } from './pages/ChangePasswordPage';
import { NotFoundPage }       from './pages/NotFoundPage';

export default function App() {
  const { isLoading } = useAuthStore();

  useEffect(() => {
    AuthService.getMe()
      .then((user) => authStore.hydrateUser(user))
      .catch(() => authStore.setLoading(false)) // ← logout() nahi, loop band
      .finally(() => authStore.setLoading(false));
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-slate-400 text-sm">Loading…</p>
        </div>
      </div>
    );
  }

  return (
    <Routes>
      <Route element={<PublicRoute />}>
        <Route path="/login"            element={<LoginPage />} />
        <Route path="/register"         element={<RegisterPage />} />
        <Route path="/forgot-password"  element={<ForgotPasswordPage />} />
        <Route path="/reset-password"   element={<ResetPasswordPage />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          <Route path="/"                element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard"       element={<DashboardPage />} />
          <Route path="/profile"         element={<ProfilePage />} />
          <Route path="/change-password" element={<ChangePasswordPage />} />
          <Route element={<AdminRoute />}>
            <Route path="/users" element={<UsersPage />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}