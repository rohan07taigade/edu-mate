import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import PrivateRoute from '../features/auth/routes/PrivateRoute';
import { useAuth } from '../features/auth/hooks/useAuth';

const Login = lazy(() => import('../features/auth/pages/Login'));
const Signup = lazy(() => import('../features/auth/pages/Signup'));
const ForgotPassword = lazy(() => import('../features/auth/pages/ForgotPassword'));
const AppShell = lazy(() => import('../layouts/AppShell'));
const LandingPage = lazy(() => import('../pages/LandingPage'));

function HomeRoute() {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? <AppShell /> : <LandingPage />;
}

export default function AppRouter() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[var(--bg-base)]" aria-busy="true" />}>
    <Routes>
      {/* Public routes */}
      <Route path="/" element={<HomeRoute />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />

      {/* Protected routes */}
      <Route element={<PrivateRoute />}>
        <Route path="/" element={<AppShell />} />
        <Route path="/history" element={<AppShell />} />
        <Route path="/bank" element={<AppShell />} />
        <Route path="/settings" element={<AppShell />} />
        <Route path="/about" element={<AppShell />} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
    </Suspense>
  );
}
