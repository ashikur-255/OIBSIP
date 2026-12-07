import { Link, Navigate, Route, Routes } from 'react-router-dom';
import { AdminLayout, AuthLayout, UserLayout } from '@/components/layout';
import { Button } from '@/components/common';
import {
  AdminLoginPage,
  ForgotPasswordPage,
  LoginPage,
  RegisterPage,
  ResetPasswordPage,
  VerifyEmailPage,
} from '@/pages/auth';
import {
  CheckoutPage,
  CustomBuilderPage,
  HomePage,
  MenuPage,
  OrderTrackingPage,
  OrdersPage,
  PolicyPage,
  ProfilePage,
} from '@/pages/user';
import {
  AdminDashboardPage,
  AdminInventoryPage,
  AdminOrdersPage,
  AdminPizzasPage,
} from '@/pages/admin';
import { ProtectedRoute } from './ProtectedRoute';
import { AdminRoute } from './AdminRoute';
import { GuestRoute } from './GuestRoute';

function NotFoundPage() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
      <p className="text-xs font-bold tracking-widest text-orange-600 uppercase">404</p>
      <h1 className="font-display mt-2 text-3xl font-bold">Slice not found</h1>
      <p className="mt-2 max-w-sm text-sm text-stone-500">
        The page you&apos;re looking for isn&apos;t on our menu. Let&apos;s get you back to fresh
        pies.
      </p>
      <Link to="/" className="mt-6">
        <Button>Back to Home</Button>
      </Link>
    </div>
  );
}

export function AppRoutes() {
  return (
    <Routes>
      {/* Public & User Routes */}
      <Route element={<UserLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/menu" element={<MenuPage />} />
        <Route path="/build-pizza" element={<CustomBuilderPage />} />
        <Route path="/policies/:type" element={<PolicyPage />} />

        <Route element={<ProtectedRoute />}>
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/orders" element={<OrdersPage />} />
          <Route path="/orders/:id" element={<OrderTrackingPage />} />
          <Route path="/profile" element={<ProfilePage />} />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Route>

      {/* Auth Routes */}
      <Route element={<AuthLayout />}>
        <Route element={<GuestRoute />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password/:token" element={<ResetPasswordPage />} />
          <Route path="/admin/login" element={<AdminLoginPage />} />
        </Route>
        <Route path="/verify-email/:token" element={<VerifyEmailPage />} />
      </Route>

      {/* Admin Routes */}
      <Route element={<AdminRoute />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="dashboard" element={<AdminDashboardPage />} />
          <Route path="orders" element={<AdminOrdersPage />} />
          <Route path="inventory" element={<AdminInventoryPage />} />
          <Route path="pizzas" element={<AdminPizzasPage />} />
        </Route>
      </Route>
    </Routes>
  );
}
