import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  Clock,
  Copy,
  CreditCard,
  Flame,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { BrandLogo, Button } from '@/components/common';
import { useToast } from '@/context';
import { isValidEmail } from '@/utils/validators';

export function Footer() {
  const [email, setEmail] = useState('');
  const { showToast } = useToast();

  const handleSubscribe = (e: FormEvent) => {
    e.preventDefault();
    if (!isValidEmail(email)) {
      showToast({
        title: 'Invalid email address',
        description: 'Please enter a valid email to join the Slice Club.',
        variant: 'error',
      });
      return;
    }
    showToast({
      title: 'Welcome to the Slice Club!',
      description: `Use code SLICE20 at checkout for 20% off your next order (${email}).`,
      variant: 'success',
    });
    setEmail('');
  };

  const handleCopyPromo = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      // Clipboard fallback ignored
    }
    showToast({
      title: `Promo Code ${code} Copied!`,
      description: 'Paste it inside your Pizza Box cart drawer at checkout.',
      variant: 'success',
    });
  };

  return (
    <footer className="border-t border-orange-300/70 bg-[#F4DEC7] text-stone-800 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-300">
      {/* Top VIP Newsletter Strip */}
      <div className="border-b border-orange-300/60 bg-gradient-to-r from-[#F9DFC6] via-[#FBE9D4] to-[#F9DFC6] dark:border-stone-800 dark:from-stone-900 dark:via-stone-950 dark:to-stone-900">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-5 px-4 py-8 sm:px-6 lg:flex-row lg:items-center lg:px-8">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-orange-600 uppercase dark:text-orange-400">
              <Sparkles className="h-3.5 w-3.5" /> Slice Club Perks
            </span>
            <h3 className="font-display text-xl font-bold text-stone-900 sm:text-2xl dark:text-white">
              Get 20% off &amp; fresh wood-fired drops in your inbox.
            </h3>
          </div>

          <form onSubmit={handleSubscribe} className="flex w-full max-w-md gap-2.5">
            <div className="relative flex-1">
              <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-stone-400" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="h-11 w-full rounded-xl border border-orange-200 bg-white pr-4 pl-10 text-sm text-stone-900 placeholder-stone-400 shadow-2xs focus:border-orange-500 focus:outline-none dark:border-stone-700 dark:bg-stone-950 dark:text-white"
                aria-label="Newsletter email"
              />
            </div>
            <Button type="submit" size="lg" className="h-11 shrink-0">
              Subscribe
            </Button>
          </form>
        </div>
      </div>

      {/* Main Footer Grid */}
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-2 lg:grid-cols-5 lg:px-8">
        {/* Brand & Contact */}
        <div className="space-y-4 lg:col-span-2">
          <BrandLogo size="md" textClassName="text-xl" />
          <p className="max-w-sm text-sm leading-relaxed text-stone-700 dark:text-stone-400">
            72-hour cold-fermented sourdough, San Marzano DOP tomatoes, and live 850°F stone-oven
            tracking straight to your door.
          </p>

          <div className="space-y-2 pt-1 text-xs text-stone-700 dark:text-stone-400">
            <p className="flex items-center gap-2">
              <MapPin className="h-3.5 w-3.5 text-orange-600 dark:text-orange-400" />
              Mirpur, Dhaka
            </p>
            <p className="flex items-center gap-2">
              <Clock className="h-3.5 w-3.5 text-orange-600 dark:text-orange-400" />
              Open Daily: 10:00 AM – 11:00 PM
            </p>
            <p className="flex items-center gap-2">
              <Phone className="h-3.5 w-3.5 text-orange-600 dark:text-orange-400" />
              <a href="tel:01708588330" className="font-medium hover:text-orange-600">
                01708588330
              </a>{' '}
              •{' '}
              <a href="mailto:ashikurr255@gmail.com" className="font-medium hover:text-orange-600">
                ashikurr255@gmail.com
              </a>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-2">
            <span className="inline-flex items-center gap-1 rounded-lg border border-stone-200/90 bg-white px-2.5 py-1 text-[11px] font-semibold text-stone-700 shadow-2xs dark:border-stone-700 dark:bg-stone-800 dark:text-stone-200">
              <CreditCard className="h-3 w-3 text-orange-600 dark:text-orange-400" /> Cards &amp; UPI
            </span>
            <span className="inline-flex items-center gap-1 rounded-lg border border-stone-200/90 bg-white px-2.5 py-1 text-[11px] font-semibold text-stone-700 shadow-2xs dark:border-stone-700 dark:bg-stone-800 dark:text-stone-200">
              <ShieldCheck className="h-3 w-3 text-emerald-600 dark:text-emerald-400" /> SSL Secured
            </span>
            <span className="inline-flex items-center gap-1 rounded-lg border border-stone-200/90 bg-white px-2.5 py-1 text-[11px] font-semibold text-stone-700 shadow-2xs dark:border-stone-700 dark:bg-stone-800 dark:text-stone-200">
              <Flame className="h-3 w-3 text-amber-600 dark:text-amber-400" /> Cash on Delivery
            </span>
          </div>
        </div>

        {/* Order */}
        <div>
          <h4 className="text-xs font-bold tracking-wider text-stone-900 uppercase dark:text-white">
            Order &amp; Studio
          </h4>
          <ul className="mt-4 space-y-2.5 text-sm text-stone-600 dark:text-stone-400">
            <li>
              <Link to="/" className="transition hover:text-orange-600">
                Home
              </Link>
            </li>
            <li>
              <Link to="/menu" className="transition hover:text-orange-600">
                Signature Menu
              </Link>
            </li>
            <li>
              <Link to="/build-pizza" className="transition hover:text-orange-600">
                Custom Pizza Studio
              </Link>
            </li>
            <li>
              <Link to="/orders" className="transition hover:text-orange-600">
                Track My Order
              </Link>
            </li>
            <li>
              <Link to="/checkout" className="transition hover:text-orange-600">
                Checkout
              </Link>
            </li>
          </ul>
        </div>

        {/* Portals */}
        <div>
          <h4 className="text-xs font-bold tracking-wider text-stone-900 uppercase dark:text-white">
            Portals
          </h4>
          <ul className="mt-4 space-y-2.5 text-sm text-stone-600 dark:text-stone-400">
            <li>
              <Link to="/login" className="transition hover:text-orange-600">
                Customer Sign In
              </Link>
            </li>
            <li>
              <Link to="/register" className="transition hover:text-orange-600">
                Create Account
              </Link>
            </li>
            <li>
              <Link to="/profile" className="transition hover:text-orange-600">
                Account Profile
              </Link>
            </li>
            <li>
              <Link to="/admin/login" className="transition hover:text-orange-600">
                Kitchen &amp; Admin Portal
              </Link>
            </li>
          </ul>
        </div>

        {/* Policies & Legal */}
        <div>
          <h4 className="text-xs font-bold tracking-wider text-stone-900 uppercase dark:text-white">
            Policies &amp; Legal
          </h4>
          <ul className="mt-4 space-y-2.5 text-sm text-stone-600 dark:text-stone-400">
            <li>
              <Link to="/policies/payment" className="transition hover:text-orange-600">
                Payment Policy
              </Link>
            </li>
            <li>
              <Link to="/policies/refund" className="transition hover:text-orange-600">
                Return &amp; Refund Policy
              </Link>
            </li>
            <li>
              <Link to="/policies/privacy" className="transition hover:text-orange-600">
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link to="/policies/delivery" className="transition hover:text-orange-600">
                Delivery &amp; Freshness
              </Link>
            </li>
            <li>
              <Link to="/policies/terms" className="transition hover:text-orange-600">
                Terms of Service
              </Link>
            </li>
          </ul>
        </div>
      </div>

      {/* Bottom Legal & Promo Strip */}
      <div className="border-t border-orange-300/60 bg-[#EAD0B5] dark:border-stone-800 dark:bg-stone-950">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-5 text-xs text-stone-700 sm:flex-row sm:px-6 lg:px-8 dark:text-stone-400">
          <p>© {new Date().getFullYear()} Paradise of Pizza Wood-Fired Kitchen. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-2">
            <span>Promo codes:</span>
            <button
              type="button"
              onClick={() => handleCopyPromo('SLICE20')}
              className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-orange-300 bg-orange-100/80 px-2.5 py-0.5 font-bold text-orange-700 transition hover:bg-orange-200/80 dark:border-orange-500/30 dark:bg-orange-500/10 dark:text-orange-400"
            >
              SLICE20 (20% off) <Copy className="h-3 w-3" />
            </button>
            <button
              type="button"
              onClick={() => handleCopyPromo('FORNO10')}
              className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-stone-300 bg-white px-2.5 py-0.5 font-bold text-stone-700 transition hover:border-stone-400 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-300"
            >
              FORNO10 (10% off) <Copy className="h-3 w-3" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
