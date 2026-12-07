import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  Boxes,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Moon,
  Pizza,
  Store,
  Sun,
} from 'lucide-react';
import { BrandLogo } from '@/components/common';
import { useAuth, useInventoryAlerts, useSocket } from '@/hooks';
import { useTheme } from '@/context';
import { cn } from '@/utils/cn';

export function AdminLayout() {
  const { actor, signOut } = useAuth();
  const { alerts } = useInventoryAlerts(true);
  const { connected, isMockRealtime } = useSocket();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const navClass = ({ isActive }: { isActive: boolean }) =>
    cn(
      'flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors',
      isActive
        ? 'bg-orange-600 text-white shadow-xs'
        : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900 dark:text-stone-300 dark:hover:bg-stone-800 dark:hover:text-white'
    );

  const handleSignOut = () => {
    signOut();
    navigate('/admin/login');
  };

  return (
    <div className="flex min-h-screen bg-stone-100 text-stone-900 dark:bg-stone-950 dark:text-stone-100">
      {/* Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-stone-200 bg-white lg:flex dark:border-stone-800 dark:bg-stone-900">
        <div className="flex h-16 items-center border-b border-stone-200 px-4 dark:border-stone-800">
          <BrandLogo size="sm" subtitle="Kitchen & Inventory" />
        </div>

        <nav className="flex-1 space-y-1.5 p-4" aria-label="Admin sidebar">
          <NavLink to="/admin/dashboard" className={navClass}>
            <LayoutDashboard className="h-4 w-4" />
            Overview
          </NavLink>
          <NavLink to="/admin/orders" className={navClass}>
            <ClipboardList className="h-4 w-4" />
            Orders Queue
          </NavLink>
          <NavLink to="/admin/inventory" className={navClass}>
            <Boxes className="h-4 w-4" />
            <span className="flex-1">Inventory</span>
            {alerts.length > 0 && (
              <span className="rounded-full bg-red-500 px-2 py-0.5 text-[11px] font-bold text-white">
                {alerts.length}
              </span>
            )}
          </NavLink>
          <NavLink to="/admin/pizzas" className={navClass}>
            <Pizza className="h-4 w-4" />
            Pizza Catalog
          </NavLink>
        </nav>

        <div className="border-t border-stone-200 p-4 dark:border-stone-800">
          <Link
            to="/"
            className="mb-2 flex items-center gap-2 rounded-xl border border-stone-200 px-3 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-50 dark:border-stone-700 dark:text-stone-300 dark:hover:bg-stone-800"
          >
            <Store className="h-4 w-4 text-orange-600" />
            View Customer Storefront
          </Link>
          <button
            type="button"
            onClick={handleSignOut}
            className="flex w-full cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 items-center justify-between border-b border-stone-200 bg-white px-4 sm:px-6 dark:border-stone-800 dark:bg-stone-900">
          <div className="flex items-center gap-3">
            <span className="lg:hidden">
              <BrandLogo size="sm" subtitle="Admin Console" />
            </span>
            <div className="hidden items-center gap-2 rounded-full border border-stone-200 px-3 py-1 text-xs font-medium text-stone-600 sm:flex dark:border-stone-700 dark:text-stone-300">
              <span
                className={cn(
                  'h-2 w-2 rounded-full',
                  connected ? 'bg-emerald-500' : 'bg-amber-500'
                )}
              />
              {isMockRealtime ? 'Live Demo Sync Active' : 'Socket Connected'}
            </div>
          </div>

          <div className="flex items-center gap-3">
            {alerts.length > 0 && (
              <Link
                to="/admin/inventory"
                className="flex items-center gap-1.5 rounded-xl bg-amber-100 px-3 py-1.5 text-xs font-bold text-amber-800 hover:bg-amber-200 dark:bg-amber-950/60 dark:text-amber-300"
              >
                <AlertTriangle className="h-3.5 w-3.5" />
                {alerts.length} Low Stock
              </Link>
            )}
            <button
              type="button"
              onClick={toggleTheme}
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-stone-200 text-stone-600 hover:bg-stone-100 dark:border-stone-700 dark:text-stone-300 dark:hover:bg-stone-800"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <div className="hidden text-right sm:block">
              <p className="text-xs font-bold text-stone-900 dark:text-white">{actor?.name}</p>
              <p className="text-[11px] text-stone-500 dark:text-stone-400">Kitchen Admin</p>
            </div>
          </div>
        </header>

        {/* Mobile Admin Nav */}
        <div className="flex gap-2 overflow-x-auto border-b border-stone-200 bg-white px-4 py-2 lg:hidden dark:border-stone-800 dark:bg-stone-900">
          <NavLink to="/admin/dashboard" className={navClass}>
            Overview
          </NavLink>
          <NavLink to="/admin/orders" className={navClass}>
            Orders
          </NavLink>
          <NavLink to="/admin/inventory" className={navClass}>
            Inventory ({alerts.length})
          </NavLink>
          <NavLink to="/admin/pizzas" className={navClass}>
            Catalog
          </NavLink>
        </div>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
