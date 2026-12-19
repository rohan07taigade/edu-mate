import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Login from '../features/auth/pages/Login';
import Signup from '../features/auth/pages/Signup';
import ForgotPassword from '../features/auth/pages/ForgotPassword';
import PrivateRoute from '../features/auth/routes/PrivateRoute';
import AppShell from '../layouts/AppShell';
import LandingPage from '../pages/LandingPage';
import { useAuth } from '../features/auth/hooks/useAuth';

function HomeRoute() {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? <AppShell /> : <LandingPage />;
}

export default function AppRouter() {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/" element={<HomeRoute />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />

      {/* Protected routes */}
      <Route element={<PrivateRoute />}>
        <Route path="/*" element={<AppShell />} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}
