import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff, Lock, Mail, ShieldCheck, Sparkles } from 'lucide-react';
import { Button, GoogleAuthButton, Input } from '@/components/common';
import { clearAuthMessages, loginAdminThunk } from '@/features/auth/authSlice';
import { useAppDispatch, useAppSelector } from '@/store';
import { useToast } from '@/context';

export function AdminLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const dispatch = useAppDispatch();
  const { loading, error } = useAppSelector((s) => s.auth);
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleFillAdmin = () => {
    dispatch(clearAuthMessages());
    setEmail('admin@fornoslice.com');
    setPassword('AdminPassword123!');
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const res = await dispatch(loginAdminThunk({ email, password }));
    if (loginAdminThunk.fulfilled.match(res)) {
      showToast({
        title: 'Admin console unlocked',
        description: `Signed in as ${res.payload.user.name}`,
        variant: 'success',
      });
      navigate('/admin/dashboard', { replace: true });
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-100 px-3 py-1 text-[11px] font-bold tracking-wider text-orange-700 uppercase dark:bg-orange-950/60 dark:text-orange-300">
          <ShieldCheck className="h-3.5 w-3.5" /> Kitchen Operations
        </span>
        <h1 className="font-display text-3xl font-bold tracking-tight text-stone-900 dark:text-white">
          Admin Portal Sign In
        </h1>
        <p className="text-sm text-stone-500 dark:text-stone-400">
          Manage live order queues, ingredient stock thresholds, and signature pizzas.
        </p>
      </div>

      <div className="flex items-center justify-between gap-3 rounded-2xl border border-amber-200/80 bg-gradient-to-r from-amber-50/90 to-orange-50/70 p-3.5 dark:border-amber-900/50 dark:from-amber-950/30 dark:to-orange-950/20">
        <div className="min-w-0 text-xs">
          <p className="font-bold text-stone-900 dark:text-amber-200">Demo Admin Credentials</p>
          <p className="mt-0.5 truncate font-mono text-[11px] text-stone-600 dark:text-stone-300">
            admin@fornoslice.com • AdminPassword123!
          </p>
        </div>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={handleFillAdmin}
          className="shrink-0 bg-white dark:bg-stone-900"
          leftIcon={<Sparkles className="h-3.5 w-3.5 text-orange-600" />}
        >
          Fill Admin
        </Button>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Admin Email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="admin@fornoslice.com"
          leftIcon={<Mail className="h-4 w-4" />}
        />

        <div className="relative">
          <Input
            label="Password"
            type={showPassword ? 'text' : 'password'}
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter admin password"
            leftIcon={<Lock className="h-4 w-4" />}
            className="pr-10"
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            className="absolute top-[33px] right-3 cursor-pointer rounded-md p-1 text-stone-400 hover:text-stone-700 dark:hover:text-stone-200"
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>

        <Button
          type="submit"
          size="lg"
          isLoading={loading}
          className="w-full"
          rightIcon={<ArrowRight className="h-4 w-4" />}
        >
          Enter Kitchen Console
        </Button>
      </form>

      <GoogleAuthButton role="admin" redirectTo="/admin/dashboard" />

      <div className="flex items-center justify-between border-t border-stone-100 pt-4 text-xs text-stone-500 dark:border-stone-800">
        <span>JWT Role-Protected</span>
        <Link to="/login" className="font-bold text-orange-600 hover:underline">
          Customer Sign In →
        </Link>
      </div>
    </div>
  );
}
