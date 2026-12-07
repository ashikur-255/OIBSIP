import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { Spinner } from '@/components/common';
import { verifyEmailThunk } from '@/features/auth/authSlice';
import { useAppDispatch, useAppSelector } from '@/store';

export function VerifyEmailPage() {
  const { token = '' } = useParams();
  const dispatch = useAppDispatch();
  const { loading, error, notice } = useAppSelector((s) => s.auth);

  useEffect(() => {
    if (token) {
      dispatch(verifyEmailThunk(token));
    }
  }, [token, dispatch]);

  if (loading) {
    return <Spinner label="Verifying your email address..." />;
  }

  return (
    <div className="space-y-5 rounded-2xl border border-stone-200 bg-white p-6 text-center shadow-xs dark:border-stone-800 dark:bg-stone-900">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600">
        <CheckCircle2 className="h-6 w-6" />
      </div>
      <h1 className="font-display text-2xl font-bold text-stone-900 dark:text-white">
        {error ? 'Verification Issue' : 'Email Verified!'}
      </h1>
      <p className="text-sm text-stone-600 dark:text-stone-400">
        {error || notice || 'Your email address is now verified.'}
      </p>
      <Link
        to="/login"
        className="inline-flex w-full items-center justify-center rounded-xl bg-orange-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-orange-700"
      >
        Continue to Sign In
      </Link>
    </div>
  );
}
