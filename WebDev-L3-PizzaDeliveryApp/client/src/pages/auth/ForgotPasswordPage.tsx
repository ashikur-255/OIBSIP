import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Mail } from 'lucide-react';
import { Button, Input } from '@/components/common';
import { forgotPasswordThunk } from '@/features/auth/authSlice';
import { useAppDispatch, useAppSelector } from '@/store';

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const dispatch = useAppDispatch();
  const { loading, error, notice, lastResetToken } = useAppSelector((s) => s.auth);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    await dispatch(forgotPasswordThunk({ email }));
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-stone-900 dark:text-white">
          Reset your password
        </h1>
        <p className="mt-1.5 text-sm text-stone-600 dark:text-stone-400">
          Enter the email associated with your account and we&apos;ll send a reset link.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
          {error}
        </div>
      )}

      {notice && (
        <div className="space-y-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs font-medium text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300">
          <p>{notice}</p>
          {lastResetToken && (
            <Link
              to={`/reset-password/${lastResetToken}`}
              className="inline-block font-bold text-orange-600 underline"
            >
              Open Simulated Reset Link →
            </Link>
          )}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Email Address"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="elena@fornoslice.com"
          leftIcon={<Mail className="h-4 w-4" />}
        />

        <Button type="submit" size="lg" isLoading={loading} className="w-full">
          Send Reset Link
        </Button>
      </form>

      <p className="text-center text-sm text-stone-600 dark:text-stone-400">
        Remembered your password?{' '}
        <Link to="/login" className="font-bold text-orange-600 hover:underline">
          Back to Sign In
        </Link>
      </p>
    </div>
  );
}
