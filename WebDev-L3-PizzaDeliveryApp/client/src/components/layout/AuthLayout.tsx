import { Link, Outlet, useLocation } from 'react-router-dom';
import { ChefHat, Clock, Flame, ShieldCheck, Sparkles, Star } from 'lucide-react';
import { PizzaArtwork } from '@/assets/pizzaArtwork';
import { BrandLogo } from '@/components/common';

export function AuthLayout() {
  const { pathname } = useLocation();
  const isAdminPortal = pathname.startsWith('/admin');

  return (
    <div className="grid min-h-screen lg:grid-cols-12">
      {/* Left Brand Showcase */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-stone-950 p-10 text-white lg:col-span-5 lg:flex xl:p-12">
        {/* Ambient warm radial lighting */}
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(234,88,12,0.26),transparent_55%),radial-gradient(circle_at_bottom_right,rgba(245,158,11,0.16),transparent_50%)]" />

        {/* Subtle decorative pizza backdrop */}
        <div className="pointer-events-none absolute -right-20 -bottom-20 h-96 w-96 opacity-30 blur-[1px]">
          <PizzaArtwork artworkKey={isAdminPortal ? 'pepperoni' : 'margherita'} />
        </div>

        {/* Top Brand */}
        <div className="relative z-10 flex items-center justify-between">
          <Link to="/" className="inline-flex">
            <BrandLogo size="md" textClassName="text-xl text-white" />
          </Link>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[11px] font-semibold text-stone-200 backdrop-blur-md">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            {isAdminPortal ? 'Kitchen Node Online' : 'Ovens Ready • 850°F'}
          </span>
        </div>

        {/* Center Editorial Hero */}
        <div className="relative z-10 my-auto max-w-md space-y-6">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-orange-500/30 bg-orange-500/15 px-3.5 py-1 text-xs font-semibold text-orange-300">
            {isAdminPortal ? (
              <>
                <ShieldCheck className="h-3.5 w-3.5" /> Kitchen Operations Console
              </>
            ) : (
              <>
                <Sparkles className="h-3.5 w-3.5" /> Stone-Baked Craftsmanship
              </>
            )}
          </span>

          <h2 className="font-display text-4xl leading-[1.12] font-bold tracking-tight">
            {isAdminPortal
              ? 'Command your kitchen, inventory & live orders.'
              : 'Build your custom wood-fired masterpiece in seconds.'}
          </h2>

          <p className="text-sm leading-relaxed text-stone-300">
            {isAdminPortal
              ? 'Monitor incoming customer tickets in real time, transition oven stages over Socket.IO, manage ingredient thresholds, and publish menu updates instantly.'
              : 'Choose from 5 artisan bases, 5 slow-simmered sauces, 4 cheeses, and fresh seasonal toppings—with live kitchen tracking from dough stretch to doorstep.'}
          </p>

          {/* Feature Highlights */}
          <div className="grid grid-cols-3 gap-3 pt-2">
            {isAdminPortal ? (
              <>
                <div className="rounded-2xl border border-white/10 bg-white/5 p-3 backdrop-blur-xs">
                  <ChefHat className="h-4 w-4 text-orange-400" />
                  <p className="mt-2 text-xs font-bold text-white">Live Queue</p>
                  <p className="text-[11px] text-stone-400">4-stage sync</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/5 p-3 backdrop-blur-xs">
                  <Flame className="h-4 w-4 text-amber-400" />
                  <p className="mt-2 text-xs font-bold text-white">Stock Alerts</p>
                  <p className="text-[11px] text-stone-400">Auto-deduct</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/5 p-3 backdrop-blur-xs">
                  <ShieldCheck className="h-4 w-4 text-emerald-400" />
                  <p className="mt-2 text-xs font-bold text-white">Full CRUD</p>
                  <p className="text-[11px] text-stone-400">Menu &amp; photos</p>
                </div>
              </>
            ) : (
              <>
                <div className="rounded-2xl border border-white/10 bg-white/5 p-3 backdrop-blur-xs">
                  <Flame className="h-4 w-4 text-orange-400" />
                  <p className="mt-2 text-xs font-bold text-white">850°F Bake</p>
                  <p className="text-[11px] text-stone-400">Stone hearth</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/5 p-3 backdrop-blur-xs">
                  <Clock className="h-4 w-4 text-amber-400" />
                  <p className="mt-2 text-xs font-bold text-white">~24 Mins</p>
                  <p className="text-[11px] text-stone-400">Avg delivery</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/5 p-3 backdrop-blur-xs">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                  <p className="mt-2 text-xs font-bold text-white">4.9 Rated</p>
                  <p className="text-[11px] text-stone-400">1,500+ pies</p>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Bottom Trust Footer */}
        <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-5 text-xs text-stone-400">
          <span>Paradise of Pizza • Est. 2026</span>
          <span>72h Sourdough • Live Socket Sync</span>
        </div>
      </div>

      {/* Right Form Container */}
      <div className="flex flex-col justify-center bg-gradient-to-br from-stone-50 via-orange-50/30 to-stone-100 px-4 py-10 sm:px-8 lg:col-span-7 dark:from-stone-950 dark:via-stone-950 dark:to-stone-900">
        <div className="mx-auto w-full max-w-md">
          <Link to="/" className="mb-6 inline-flex lg:hidden">
            <BrandLogo size="sm" />
          </Link>

          <div className="rounded-3xl border border-stone-200/90 bg-white p-7 shadow-[0_20px_50px_-15px_rgba(28,25,23,0.1)] sm:p-9 dark:border-stone-800 dark:bg-stone-900">
            <Outlet />
          </div>
        </div>
      </div>
    </div>
  );
}
