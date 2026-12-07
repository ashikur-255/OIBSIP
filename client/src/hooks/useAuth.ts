import { useCallback } from 'react';
import { useAppDispatch, useAppSelector } from '@/store';
import { logout } from '@/features/auth/authSlice';

export function useAuth() {
  const dispatch = useAppDispatch();
  const { actor, token, loading, error, notice } = useAppSelector((s) => s.auth);

  const isAuthenticated = Boolean(actor && token);
  const isAdmin = actor?.role === 'admin';
  const isUser = actor?.role === 'user';

  const signOut = useCallback(() => {
    dispatch(logout());
  }, [dispatch]);

  return {
    actor,
    token,
    loading,
    error,
    notice,
    isAuthenticated,
    isAdmin,
    isUser,
    signOut,
  };
}
