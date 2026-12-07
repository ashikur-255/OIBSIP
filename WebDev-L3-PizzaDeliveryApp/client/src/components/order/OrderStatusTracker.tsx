import { Check, ChefHat, ClipboardCheck, Home, Truck, XCircle } from 'lucide-react';
import { ORDER_STATUS_FLOW } from '@/utils/constants';
import { formatDateTime } from '@/utils/date';
import { cn } from '@/utils/cn';
import type { Order, OrderStatus } from '@/types';

const STATUS_ICONS: Record<OrderStatus, typeof ClipboardCheck> = {
  ORDER_RECEIVED: ClipboardCheck,
  IN_KITCHEN: ChefHat,
  SENT_TO_DELIVERY: Truck,
  DELIVERED: Home,
  CANCELLED: ClipboardCheck,
};

export function OrderStatusTracker({ order }: { order: Order }) {
  if (order.status === 'CANCELLED') {
    const cancelEntry = order.timeline.find((t) => t.status === 'CANCELLED');
    return (
      <div className="flex items-start gap-4 rounded-2xl border border-red-200 bg-red-50/80 p-5 dark:border-red-900/60 dark:bg-red-950/30">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-600 text-white">
          <XCircle className="h-6 w-6" />
        </div>
        <div>
          <h3 className="font-display text-lg font-bold text-red-900 dark:text-red-200">
            Order Cancelled
          </h3>
          <p className="mt-0.5 text-sm text-red-700 dark:text-red-300">
            {cancelEntry?.note || 'This order was cancelled before dispatch and stock was restored.'}
          </p>
          {cancelEntry && (
            <p className="mt-1.5 text-xs font-semibold text-red-600 dark:text-red-400">
              Cancelled {formatDateTime(cancelEntry.timestamp)}
              {order.paymentStatus === 'REFUNDED' && ' • Payment Refunded'}
            </p>
          )}
        </div>
      </div>
    );
  }

  const activeIdx = ORDER_STATUS_FLOW.findIndex((s) => s.status === order.status);

  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-4">
        {ORDER_STATUS_FLOW.map((step, index) => {
          const Icon = STATUS_ICONS[step.status];
          const isCompleted = index < activeIdx || order.status === 'DELIVERED';
          const isCurrent = index === activeIdx && order.status !== 'DELIVERED';
          const entry = order.timeline.find((t) => t.status === step.status);

          return (
            <div
              key={step.status}
              className={cn(
                'relative flex flex-col rounded-2xl border p-4 transition-all',
                isCurrent
                  ? 'border-orange-500 bg-orange-50/70 shadow-sm dark:border-orange-500 dark:bg-orange-950/30'
                  : isCompleted
                    ? 'border-emerald-200 bg-emerald-50/50 dark:border-emerald-900/60 dark:bg-emerald-950/20'
                    : 'border-stone-200 bg-stone-50/60 opacity-65 dark:border-stone-800 dark:bg-stone-900/50'
              )}
            >
              <div className="flex items-center justify-between">
                <div
                  className={cn(
                    'flex h-10 w-10 items-center justify-center rounded-xl',
                    isCurrent
                      ? 'bg-orange-600 text-white'
                      : isCompleted
                        ? 'bg-emerald-600 text-white'
                        : 'bg-stone-200 text-stone-500 dark:bg-stone-800'
                  )}
                >
                  {isCompleted && !isCurrent ? (
                    <Check className="h-5 w-5" />
                  ) : (
                    <Icon className="h-5 w-5" />
                  )}
                </div>

                {isCurrent && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-600/15 px-2.5 py-0.5 text-[11px] font-bold text-orange-700 dark:text-orange-300">
                    <span className="h-1.5 w-1.5 animate-ping rounded-full bg-orange-600" />
                    Live
                  </span>
                )}
              </div>

              <h4 className="mt-3 text-sm font-bold text-stone-900 dark:text-white">
                {step.label}
              </h4>
              <p className="mt-1 text-xs leading-relaxed text-stone-600 dark:text-stone-400">
                {step.description}
              </p>

              {entry && (
                <p className="mt-auto pt-3 text-[11px] font-semibold text-stone-500 dark:text-stone-400">
                  {formatDateTime(entry.timestamp)}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
