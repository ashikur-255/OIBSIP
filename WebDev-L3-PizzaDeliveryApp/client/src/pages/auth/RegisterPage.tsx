import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Lock, Mail, Phone, User as UserIcon } from 'lucide-react';
import { Button, GoogleAuthButton, Input } from '@/components/common';
import { registerUserThunk } from '@/features/auth/authSlice';
import { useAppDispatch, useAppSelector } from '@/store';
import { getPasswordStrength, isValidEmail, isValidPhone } from '@/utils/validators';

export function RegisterPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [validationError, setValidationError] = useState('');
  const dispatch = useAppDispatch();
  const { loading, error, notice, lastVerificationToken } = useAppSelector((s) => s.auth);

  const strength = getPasswordStrength(password);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setValidationError('');
    if (!isValidEmail(email)) {
      setValidationError('Please enter a valid email address.');
      return;
    }
    if (!isValidPhone(phone)) {
      setValidationError('Please enter a valid 10+ digit phone number.');
      return;
    }
    if (password.length < 8) {
      setValidationError('Password must be at least 8 characters long.');
      return;
    }
    await dispatch(registerUserThunk({ name, email, phone, password }));
  };

  if (notice && lastVerificationToken) {
    return (
      <div className="space-y-5 rounded-2xl border border-emerald-200 bg-white p-6 text-center shadow-xs dark:border-emerald-900/60 dark:bg-stone-900">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600">
          <CheckCircle2 className="h-6 w-6" />
        </div>
        <h2 className="font-display text-2xl font-bold text-stone-900 dark:text-white">
          Verify your email
        </h2>
        <p className="text-sm text-stone-600 dark:text-stone-400">{notice}</p>
        <div className="pt-2">
          <Link
            to={`/verify-email/${lastVerificationToken}`}
            className="inline-flex w-full items-center justify-center rounded-xl bg-orange-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-orange-700"
          >
            Simulate Email Verification Link
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-stone-900 dark:text-white">
          Create your account
        </h1>
        <p className="mt-1.5 text-sm text-stone-600 dark:text-stone-400">
          Save delivery addresses, unlock promo rewards, and track orders live.
        </p>
      </div>

      {(validationError || error) && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
          {validationError || error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Full Name"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Elena Rostova"
          leftIcon={<UserIcon className="h-4 w-4" />}
        />
        <Input
          label="Email Address"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="elena@example.com"
          leftIcon={<Mail className="h-4 w-4" />}
        />
        <Input
          label="Phone Number"
          type="tel"
          required
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="+1 (555) 234-8910"
          leftIcon={<Phone className="h-4 w-4" />}
        />
        <div>
          <Input
            label="Password"
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Minimum 8 characters"
            leftIcon={<Lock className="h-4 w-4" />}
          />
          {password && (
            <p className="mt-1 text-xs text-stone-500">
              Strength: <span className="font-bold text-stone-800 dark:text-stone-200">{strength.label}</span>
            </p>
          )}
        </div>

        <Button type="submit" size="lg" isLoading={loading} className="w-full">
          Create Account
        </Button>
      </form>

      <GoogleAuthButton role="user" redirectTo="/menu" label="Sign up with Google" />

      <p className="text-center text-sm text-stone-600 dark:text-stone-400">
        Already have an account?{' '}
        <Link to="/login" className="font-bold text-orange-600 hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}
