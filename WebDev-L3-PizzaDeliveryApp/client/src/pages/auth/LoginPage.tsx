import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail, Sparkles } from 'lucide-react';
import { Button, GoogleAuthButton, Input } from '@/components/common';
import { clearAuthMessages, loginUserThunk } from '@/features/auth/authSlice';
import { useAppDispatch, useAppSelector } from '@/store';
import { useToast } from '@/context';

export function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const dispatch = useAppDispatch();
  const { loading, error } = useAppSelector((s) => s.auth);
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const from = (location.state as { from?: string } | null)?.from ?? '/menu';

  const handleFillDemo = () => {
    dispatch(clearAuthMessages());
    setEmail('elena@fornoslice.com');
    setPassword('Password123!');
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const res = await dispatch(loginUserThunk({ email, password }));
    if (loginUserThunk.fulfilled.match(res)) {
      showToast({
        title: `Welcome back, ${res.payload.user.name.split(' ')[0]}!`,
        variant: 'success',
      });
      navigate(from, { replace: true });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-stone-900 dark:text-white">
          Sign in to Paradise of Pizza
        </h1>
        <p className="mt-1.5 text-sm text-stone-600 dark:text-stone-400">
          Order signature pies, customize your own crust, and track live oven status.
        </p>
      </div>

      {/* 1-Click Demo Credentials */}
      <div className="flex items-center justify-between rounded-2xl border border-orange-200 bg-orange-50/70 p-3.5 dark:border-orange-900/60 dark:bg-orange-950/30">
        <div className="text-xs">
          <p className="font-bold text-orange-900 dark:text-orange-200">Demo Customer Account</p>
          <p className="text-orange-700 dark:text-orange-300">elena@fornoslice.com • Password123!</p>
        </div>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={handleFillDemo}
          leftIcon={<Sparkles className="h-3.5 w-3.5 text-orange-600" />}
        >
          Fill Demo
        </Button>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Email Address"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          leftIcon={<Mail className="h-4 w-4" />}
        />

        <div className="relative">
          <Input
            label="Password"
            type={showPassword ? 'text' : 'password'}
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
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

        <div className="flex items-center justify-between text-xs">
          <Link
            to="/forgot-password"
            className="font-semibold text-orange-600 hover:text-orange-700"
          >
            Forgot password?
          </Link>
          <Link
            to="/admin/login"
            className="font-semibold text-stone-500 hover:text-stone-900 dark:text-stone-400"
          >
            Admin Portal →
          </Link>
        </div>

        <Button type="submit" size="lg" isLoading={loading} className="w-full">
          Sign In
        </Button>
      </form>

      <GoogleAuthButton role="user" redirectTo={from} />

      <p className="text-center text-sm text-stone-600 dark:text-stone-400">
        New to Paradise of Pizza?{' '}
        <Link to="/register" className="font-bold text-orange-600 hover:underline">
          Create an account
        </Link>
      </p>
    </div>
  );
}
