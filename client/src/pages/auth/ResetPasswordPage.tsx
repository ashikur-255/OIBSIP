import { useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Lock } from 'lucide-react';
import { Button, Input } from '@/components/common';
import { resetPasswordThunk } from '@/features/auth/authSlice';
import { useAppDispatch, useAppSelector } from '@/store';
import { useToast } from '@/context';

export function ResetPasswordPage() {
  const { token = '' } = useParams();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [mismatch, setMismatch] = useState('');
  const dispatch = useAppDispatch();
  const { loading, error } = useAppSelector((s) => s.auth);
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (password.length < 8) {
      setMismatch('Password must be at least 8 characters.');
      return;
    }
    if (password !== confirm) {
      setMismatch('Passwords do not match.');
      return;
    }
    setMismatch('');
    const res = await dispatch(resetPasswordThunk({ token, password }));
    if (resetPasswordThunk.fulfilled.match(res)) {
      showToast({ title: 'Password updated', description: 'Please sign in.', variant: 'success' });
      navigate('/login');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-stone-900 dark:text-white">
          Choose a new password
        </h1>
        <p className="mt-1.5 text-sm text-stone-600 dark:text-stone-400">
          Set a strong password for your Paradise of Pizza account.
        </p>
      </div>

      {(mismatch || error) && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
          {mismatch || error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="New Password"
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          leftIcon={<Lock className="h-4 w-4" />}
        />
        <Input
          label="Confirm Password"
          type="password"
          required
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          leftIcon={<Lock className="h-4 w-4" />}
        />
        <Button type="submit" size="lg" isLoading={loading} className="w-full">
          Update Password
        </Button>
      </form>

      <p className="text-center text-sm text-stone-500">
        <Link to="/login" className="font-semibold text-orange-600 hover:underline">
          Return to Sign In
        </Link>
      </p>
    </div>
  );
}
