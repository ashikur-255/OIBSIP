import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Input, Modal } from '@/components/common';
import {
  googleLoginAdminThunk,
  googleLoginUserThunk,
} from '@/features/auth/authSlice';
import { useToast } from '@/context';
import { useAppDispatch } from '@/store';

declare global {
  interface Window {
    google?: {
      accounts?: {
        id?: {
          initialize: (opts: {
            client_id: string;
            callback: (res: { credential?: string }) => void;
          }) => void;
          prompt: () => void;
        };
      };
    };
  }
}

interface GoogleAuthButtonProps {
  role?: 'user' | 'admin';
  redirectTo?: string;
  label?: string;
}

export function GoogleAuthButton({
  role = 'user',
  redirectTo,
  label = 'Continue with Google',
}: GoogleAuthButtonProps) {
  const dispatch = useAppDispatch();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [modalOpen, setModalOpen] = useState(false);
  const [email, setEmail] = useState(
    role === 'admin' ? 'admin@fornoslice.com' : 'ashikurr255@gmail.com'
  );
  const [name, setName] = useState(role === 'admin' ? 'Chef Marco Bellini' : 'Ashikur Rahman');
  const [submitting, setSubmitting] = useState(false);

  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined;

  const completeGoogleSignIn = async (payload: {
    credential?: string;
    email?: string;
    name?: string;
  }) => {
    setSubmitting(true);
    try {
      if (role === 'admin') {
        const res = await dispatch(googleLoginAdminThunk(payload));
        if (googleLoginAdminThunk.fulfilled.match(res)) {
          setModalOpen(false);
          showToast({
            title: 'Signed in with Google',
            description: `Welcome back, ${res.payload.user.name}`,
            variant: 'success',
          });
          navigate(redirectTo ?? '/admin/dashboard', { replace: true });
        } else {
          showToast({
            title: 'Google Admin Sign-In Failed',
            description: String(res.payload ?? 'Account is not an authorized Kitchen Admin.'),
            variant: 'error',
          });
        }
      } else {
        const res = await dispatch(googleLoginUserThunk(payload));
        if (googleLoginUserThunk.fulfilled.match(res)) {
          setModalOpen(false);
          showToast({
            title: `Welcome, ${res.payload.user.name.split(' ')[0]}!`,
            description: 'Signed in with your Google account.',
            variant: 'success',
          });
          navigate(redirectTo ?? '/menu', { replace: true });
        } else {
          showToast({
            title: 'Google Sign-In Failed',
            description: String(res.payload ?? 'Could not complete Google sign in.'),
            variant: 'error',
          });
        }
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleClick = () => {
    if (googleClientId && window.google?.accounts?.id) {
      window.google.accounts.id.initialize({
        client_id: googleClientId,
        callback: (res) => {
          if (res.credential) {
            void completeGoogleSignIn({ credential: res.credential });
          }
        },
      });
      window.google.accounts.id.prompt();
      return;
    }
    setModalOpen(true);
  };

  const handleModalSubmit = async (e: FormEvent) => {
    e.preventDefault();
    await completeGoogleSignIn({ email: email.trim(), name: name.trim() });
  };

  return (
    <>
      <div className="space-y-3">
        <div className="relative flex items-center py-1">
          <div className="flex-grow border-t border-stone-200 dark:border-stone-800" />
          <span className="mx-3 shrink-0 text-[11px] font-semibold tracking-wider text-stone-400 uppercase">
            or continue with
          </span>
          <div className="flex-grow border-t border-stone-200 dark:border-stone-800" />
        </div>

        <button
          type="button"
          onClick={handleClick}
          disabled={submitting}
          className="flex h-11 w-full cursor-pointer items-center justify-center gap-3 rounded-xl border border-stone-300 bg-white px-4 text-sm font-semibold text-stone-800 shadow-2xs transition hover:bg-stone-50 active:scale-[0.99] disabled:opacity-60 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100 dark:hover:bg-stone-800"
        >
          <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M23.745 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-8.97z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
            />
            <path
              fill="#FBBC05"
              d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
            />
          </svg>
          <span>{label}</span>
        </button>
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Sign in with Google"
        subtitle={
          role === 'admin'
            ? 'Choose an authorized Kitchen Admin Google account.'
            : 'Choose or enter your Google account to continue.'
        }
      >
        <form onSubmit={handleModalSubmit} className="space-y-4">
          <div className="space-y-2">
            {role === 'user' ? (
              <div className="grid gap-2 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => {
                    setEmail('ashikurr255@gmail.com');
                    setName('Ashikur Rahman');
                  }}
                  className="cursor-pointer rounded-xl border border-stone-200 p-3 text-left text-xs transition hover:border-orange-500 dark:border-stone-800"
                >
                  <p className="font-bold text-stone-900 dark:text-white">Ashikur Rahman</p>
                  <p className="text-stone-500">ashikurr255@gmail.com</p>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEmail('elena@fornoslice.com');
                    setName('Elena Rostova');
                  }}
                  className="cursor-pointer rounded-xl border border-stone-200 p-3 text-left text-xs transition hover:border-orange-500 dark:border-stone-800"
                >
                  <p className="font-bold text-stone-900 dark:text-white">Elena Rostova</p>
                  <p className="text-stone-500">elena@fornoslice.com</p>
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setEmail('admin@fornoslice.com');
                  setName('Chef Marco Bellini');
                }}
                className="w-full cursor-pointer rounded-xl border border-stone-200 p-3 text-left text-xs transition hover:border-orange-500 dark:border-stone-800"
              >
                <p className="font-bold text-stone-900 dark:text-white">Chef Marco Bellini (Admin)</p>
                <p className="text-stone-500">admin@fornoslice.com</p>
              </button>
            )}
          </div>

          <Input
            label="Google Email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          {role === 'user' && (
            <Input
              label="Full Name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          )}

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={submitting}>
              Continue as {email.split('@')[0]}
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
