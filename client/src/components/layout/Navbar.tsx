import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  LogOut,
  Menu,
  Moon,
  ShieldCheck,
  ShoppingBag,
  Sun,
  User as UserIcon,
  X,
} from 'lucide-react';
import { BrandLogo } from '@/components/common';
import { useAuth, useCart } from '@/hooks';
import { useTheme } from '@/context';
import { useAppDispatch, useAppSelector } from '@/store';
import { setMobileNavOpen } from '@/store/slices/uiSlice';
import { cn } from '@/utils/cn';
import { USE_MOCK_API } from '@/utils/constants';

export function Navbar() {
  const { actor, isAuthenticated, isAdmin, signOut } = useAuth();
  const { itemCount, openCart } = useCart();
  const { theme, toggleTheme } = useTheme();
  const dispatch = useAppDispatch();
  const isMobileOpen = useAppSelector((s) => s.ui.isMobileNavOpen);
  const navigate = useNavigate();

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    cn(
      'rounded-lg px-3 py-2 text-sm font-semibold transition-colors',
      isActive
        ? 'bg-orange-50 text-orange-700 dark:bg-orange-950/50 dark:text-orange-300'
        : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900 dark:text-stone-300 dark:hover:bg-stone-800/70 dark:hover:text-white'
    );

  const handleLogout = () => {
    signOut();
    dispatch(setMobileNavOpen(false));
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200/80 bg-white/90 backdrop-blur-md dark:border-stone-800 dark:bg-stone-950/90">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <Link to="/" className="flex items-center gap-2">
            <BrandLogo size="sm" />
            {USE_MOCK_API && (
              <span className="hidden rounded-md bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold tracking-wider text-amber-800 uppercase sm:inline-block dark:bg-amber-950/70 dark:text-amber-300">
                Demo Mode
              </span>
            )}
          </Link>
        </div>

        {/* Desktop Links */}
        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary navigation">
          <NavLink to="/" end className={navLinkClass}>
            Home
          </NavLink>
          <NavLink to="/menu" className={navLinkClass}>
            Menu
          </NavLink>
          <NavLink to="/build-pizza" className={navLinkClass}>
            Pizza Studio
          </NavLink>
          {isAuthenticated && !isAdmin && (
            <NavLink to="/orders" className={navLinkClass}>
              My Orders
            </NavLink>
          )}
          {isAdmin && (
            <NavLink to="/admin/dashboard" className={navLinkClass}>
              Admin Console
            </NavLink>
          )}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-stone-200 text-stone-600 transition hover:bg-stone-100 dark:border-stone-800 dark:text-stone-300 dark:hover:bg-stone-800"
            aria-label="Toggle color theme"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={openCart}
            className="relative flex h-9 cursor-pointer items-center gap-2 rounded-xl border border-stone-200 bg-stone-50 px-3 text-sm font-semibold text-stone-800 transition hover:bg-stone-100 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-100 dark:hover:bg-stone-800"
            aria-label="Open cart"
          >
            <ShoppingBag className="h-4 w-4 text-orange-600 dark:text-orange-400" />
            <span className="hidden sm:inline">Cart</span>
            {itemCount > 0 && (
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-orange-600 px-1.5 text-[11px] font-bold text-white">
                {itemCount}
              </span>
            )}
          </button>

          {isAuthenticated ? (
            <div className="hidden items-center gap-2 md:flex">
              <Link
                to={isAdmin ? '/admin/dashboard' : '/profile'}
                className="flex items-center gap-2 rounded-xl border border-stone-200 px-3 py-1.5 text-sm font-semibold text-stone-700 hover:bg-stone-50 dark:border-stone-800 dark:text-stone-200 dark:hover:bg-stone-800"
              >
                {isAdmin ? (
                  <ShieldCheck className="h-4 w-4 text-orange-600" />
                ) : actor && actor.role === 'user' && actor.avatarUrl ? (
                  <img
                    src={actor.avatarUrl}
                    alt={actor.name}
                    className="h-5 w-5 rounded-full object-cover"
                  />
                ) : (
                  <UserIcon className="h-4 w-4 text-orange-600" />
                )}
                <span className="max-w-28 truncate">{actor?.name.split(' ')[0]}</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl text-stone-500 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40"
                title="Sign out"
                aria-label="Sign out"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="hidden items-center gap-2 md:flex">
              <Link
                to="/admin/login"
                className="rounded-xl px-3 py-2 text-xs font-semibold text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-white"
              >
                Admin
              </Link>
              <Link
                to="/login"
                className="rounded-xl bg-stone-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-stone-800 dark:bg-orange-600 dark:hover:bg-orange-700"
              >
                Sign In
              </Link>
            </div>
          )}

          <button
            type="button"
            onClick={() => dispatch(setMobileNavOpen(!isMobileOpen))}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-stone-200 text-stone-700 md:hidden dark:border-stone-800 dark:text-stone-200"
            aria-label="Toggle mobile menu"
          >
            {isMobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Nav */}
      {isMobileOpen && (
        <div className="border-t border-stone-200 bg-white px-4 py-3 md:hidden dark:border-stone-800 dark:bg-stone-950">
          <div className="flex flex-col gap-1">
            <NavLink
              to="/"
              end
              className={navLinkClass}
              onClick={() => dispatch(setMobileNavOpen(false))}
            >
              Home
            </NavLink>
            <NavLink
              to="/menu"
              className={navLinkClass}
              onClick={() => dispatch(setMobileNavOpen(false))}
            >
              Menu
            </NavLink>
            <NavLink
              to="/build-pizza"
              className={navLinkClass}
              onClick={() => dispatch(setMobileNavOpen(false))}
            >
              Pizza Studio
            </NavLink>
            {isAuthenticated && !isAdmin && (
              <>
                <NavLink
                  to="/orders"
                  className={navLinkClass}
                  onClick={() => dispatch(setMobileNavOpen(false))}
                >
                  My Orders
                </NavLink>
                <NavLink
                  to="/profile"
                  className={navLinkClass}
                  onClick={() => dispatch(setMobileNavOpen(false))}
                >
                  Profile
                </NavLink>
              </>
            )}
            {isAdmin && (
              <NavLink
                to="/admin/dashboard"
                className={navLinkClass}
                onClick={() => dispatch(setMobileNavOpen(false))}
              >
                Admin Console
              </NavLink>
            )}
            <div className="mt-2 border-t border-stone-200 pt-2 dark:border-stone-800">
              {isAuthenticated ? (
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-red-600"
                >
                  <LogOut className="h-4 w-4" /> Sign Out ({actor?.name})
                </button>
              ) : (
                <div className="flex gap-2">
                  <Link
                    to="/login"
                    onClick={() => dispatch(setMobileNavOpen(false))}
                    className="flex-1 rounded-xl bg-orange-600 py-2 text-center text-sm font-semibold text-white"
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/admin/login"
                    onClick={() => dispatch(setMobileNavOpen(false))}
                    className="flex-1 rounded-xl border border-stone-300 py-2 text-center text-sm font-semibold text-stone-700 dark:border-stone-700 dark:text-stone-200"
                  >
                    Admin Portal
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
