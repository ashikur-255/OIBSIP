import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChefHat,
  Info,
  ShoppingBag,
  Truck,
  X,
  XCircle,
} from 'lucide-react';
import { cn } from '@/utils/cn';

export type ToastVariant = 'success' | 'error' | 'warning' | 'info';

interface ToastItem {
  id: string;
  title: string;
  description?: string;
  variant: ToastVariant;
}

interface ToastContextValue {
  showToast: (toast: Omit<ToastItem, 'id'>) => void;
}

const ToastContext = createContext<ToastContextValue | undefined>(undefined);

function getContextualVisual(toast: ToastItem) {
  const text = `${toast.title} ${toast.description ?? ''}`.toLowerCase();

  if (toast.variant === 'error') {
    return {
      icon: <XCircle className="h-10 w-10 text-red-600 dark:text-red-400" />,
      ringClass: 'bg-red-100 ring-8 ring-red-50 dark:bg-red-950/60 dark:ring-red-950/30',
      barClass: 'bg-red-500',
      btnClass: 'bg-red-600 hover:bg-red-700 text-white',
      badge: 'Action Needed',
      buttonLabel: 'Close',
    };
  }

  if (toast.variant === 'warning') {
    return {
      icon: <AlertTriangle className="h-10 w-10 text-amber-600 dark:text-amber-400" />,
      ringClass: 'bg-amber-100 ring-8 ring-amber-50 dark:bg-amber-950/60 dark:ring-amber-950/30',
      barClass: 'bg-amber-500',
      btnClass: 'bg-amber-600 hover:bg-amber-700 text-white',
      badge: 'Inventory Alert',
      buttonLabel: 'Got It',
    };
  }

  if (text.includes('kitchen') || text.includes('oven')) {
    return {
      icon: <ChefHat className="h-10 w-10 text-orange-600 dark:text-orange-400" />,
      ringClass: 'bg-orange-100 ring-8 ring-orange-50 dark:bg-orange-950/60 dark:ring-orange-950/30',
      barClass: 'bg-orange-500',
      btnClass: 'bg-orange-600 hover:bg-orange-700 text-white',
      badge: 'In The Kitchen',
      buttonLabel: 'Awesome!',
    };
  }

  if (text.includes('delivery') || text.includes('on the way')) {
    return {
      icon: <Truck className="h-10 w-10 text-sky-600 dark:text-sky-400" />,
      ringClass: 'bg-sky-100 ring-8 ring-sky-50 dark:bg-sky-950/60 dark:ring-sky-950/30',
      barClass: 'bg-sky-500',
      btnClass: 'bg-sky-600 hover:bg-sky-700 text-white',
      badge: 'Out For Delivery',
      buttonLabel: 'Track Order',
    };
  }

  if (text.includes('cart') || text.includes('added') || text.includes('box')) {
    return {
      icon: <ShoppingBag className="h-10 w-10 text-orange-600 dark:text-orange-400" />,
      ringClass: 'bg-orange-100 ring-8 ring-orange-50 dark:bg-orange-950/60 dark:ring-orange-950/30',
      barClass: 'bg-orange-500',
      btnClass: 'bg-orange-600 hover:bg-orange-700 text-white',
      badge: 'Added to Box',
      buttonLabel: 'Continue',
    };
  }

  if (toast.variant === 'info') {
    return {
      icon: <Info className="h-10 w-10 text-orange-600 dark:text-orange-400" />,
      ringClass: 'bg-orange-100 ring-8 ring-orange-50 dark:bg-orange-950/60 dark:ring-orange-950/30',
      barClass: 'bg-orange-500',
      btnClass: 'bg-stone-900 hover:bg-stone-800 text-white dark:bg-orange-600',
      badge: 'Notification',
      buttonLabel: 'OK',
    };
  }

  return {
    icon: <CheckCircle2 className="h-10 w-10 text-emerald-600 dark:text-emerald-400" />,
    ringClass: 'bg-emerald-100 ring-8 ring-emerald-50 dark:bg-emerald-950/60 dark:ring-emerald-950/30',
    barClass: 'bg-emerald-500',
    btnClass: 'bg-emerald-600 hover:bg-emerald-700 text-white',
    badge: 'Success',
    buttonLabel: 'Great!',
  };
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [queue, setQueue] = useState<ToastItem[]>([]);
  const timerRef = useRef<number | null>(null);
  const current = queue[0] ?? null;

  const dismissCurrent = useCallback(() => {
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setQueue((prev) => prev.slice(1));
  }, []);

  const showToast = useCallback((toast: Omit<ToastItem, 'id'>) => {
    const id = `sweet-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setQueue((prev) => [...prev.slice(-2), { ...toast, id }]);
  }, []);

  useEffect(() => {
    if (!current) return;
    timerRef.current = window.setTimeout(() => {
      dismissCurrent();
    }, 3600);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') dismissCurrent();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [current, dismissCurrent]);

  const visual = current ? getContextualVisual(current) : null;

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}

      {current && visual && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/45 p-4 backdrop-blur-xs"
          role="alertdialog"
          aria-live="assertive"
          onClick={dismissCurrent}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="animate-sweet-pop relative w-full max-w-sm overflow-hidden rounded-3xl border border-stone-200 bg-white p-6 text-center shadow-2xl dark:border-stone-800 dark:bg-stone-900"
          >
            <button
              type="button"
              onClick={dismissCurrent}
              className="absolute top-4 right-4 cursor-pointer rounded-full p-1.5 text-stone-400 transition hover:bg-stone-100 hover:text-stone-700 dark:hover:bg-stone-800"
              aria-label="Close popup"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="mx-auto mt-2 mb-4 flex h-20 w-20 items-center justify-center rounded-full transition-transform">
              <div
                className={cn(
                  'flex h-16 w-16 items-center justify-center rounded-full',
                  visual.ringClass
                )}
              >
                {visual.icon}
              </div>
            </div>

            <span className="inline-block rounded-full bg-stone-100 px-3 py-0.5 text-[10px] font-bold tracking-wider text-stone-600 uppercase dark:bg-stone-800 dark:text-stone-300">
              {visual.badge}
            </span>

            <h3 className="font-display mt-2.5 text-xl font-bold text-stone-900 dark:text-white">
              {current.title}
            </h3>

            {current.description && (
              <p className="mt-1.5 text-sm leading-relaxed text-stone-600 dark:text-stone-400">
                {current.description}
              </p>
            )}

            <div className="mt-6">
              <button
                type="button"
                onClick={dismissCurrent}
                className={cn(
                  'w-full cursor-pointer rounded-xl px-5 py-2.5 text-sm font-bold shadow-xs transition active:scale-[0.98]',
                  visual.btnClass
                )}
              >
                {visual.buttonLabel}
              </button>
            </div>

            {/* Auto-close progress bar */}
            <div className="absolute right-0 bottom-0 left-0 h-1 bg-stone-100 dark:bg-stone-800">
              <div
                key={current.id}
                className={cn('animate-sweet-progress h-full', visual.barClass)}
              />
            </div>
          </div>
        </div>
      )}
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within ToastProvider');
  }
  return ctx;
}
