import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../features/auth/hooks/useAuth';

const Login = lazy(() => import('../features/auth/pages/Login'));
const Signup = lazy(() => import('../features/auth/pages/Signup'));
const ForgotPassword = lazy(() => import('../features/auth/pages/ForgotPassword'));
const AppShell = lazy(() => import('../layouts/AppShell'));
const LandingPage = lazy(() => import('../pages/LandingPage'));

function ApplicationRoute() {
  const { isAuthenticated } = useAuth();
  const location = useLocation();
  if (isAuthenticated) return <AppShell />;
  if (location.pathname === '/') return <LandingPage />;
  return <Navigate to="/login" replace state={{ from: location }} />;
}

export default function AppRouter() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[var(--bg-base)]" aria-busy="true" />}>
    <Routes>
      {/* Public routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />

      <Route path="*" element={<ApplicationRoute />} />
    </Routes>
    </Suspense>
  );
}
