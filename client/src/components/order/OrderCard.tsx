import { Link } from 'react-router-dom';
import { ArrowRight, Clock } from 'lucide-react';
import { Badge, Card } from '@/components/common';
import { formatCurrency } from '@/utils/currency';
import { formatDateTime } from '@/utils/date';
import type { Order, OrderStatus } from '@/types';

const STATUS_BADGE_MAP: Record<
  OrderStatus,
  { label: string; variant: 'orange' | 'amber' | 'blue' | 'green' | 'red' }
> = {
  ORDER_RECEIVED: { label: 'Order Received', variant: 'amber' },
  IN_KITCHEN: { label: 'In the Kitchen', variant: 'orange' },
  SENT_TO_DELIVERY: { label: 'Out for Delivery', variant: 'blue' },
  DELIVERED: { label: 'Delivered', variant: 'green' },
  CANCELLED: { label: 'Cancelled', variant: 'red' },
};

export function OrderCard({ order }: { order: Order }) {
  const badge = STATUS_BADGE_MAP[order.status];

  return (
    <Card className="p-5 transition hover:shadow-md">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="font-display text-lg font-bold text-stone-900 dark:text-white">
              {order.orderNumber}
            </span>
            <Badge variant={badge.variant}>{badge.label}</Badge>
          </div>
          <p className="mt-1 flex items-center gap-1.5 text-xs text-stone-500 dark:text-stone-400">
            <Clock className="h-3.5 w-3.5" />
            Placed {formatDateTime(order.createdAt)}
          </p>
        </div>

        <div className="text-right">
          <p className="text-lg font-extrabold text-stone-900 dark:text-white">
            {formatCurrency(order.totalAmount)}
          </p>
          <p className="text-xs text-stone-500">{order.items.length} item(s)</p>
        </div>
      </div>

      <div className="mt-4 space-y-1 border-t border-stone-100 pt-3 text-xs text-stone-600 dark:border-stone-800 dark:text-stone-400">
        {order.items.map((item) => (
          <div key={item.id} className="flex justify-between">
            <span>
              {item.quantity}x {item.name} ({item.size})
            </span>
            <span className="font-semibold text-stone-800 dark:text-stone-200">
              {formatCurrency(item.totalPrice)}
            </span>
          </div>
        ))}
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-stone-100 pt-3 dark:border-stone-800">
        <span className="text-xs font-medium text-stone-500">
          {order.status === 'DELIVERED'
            ? 'Completed'
            : `Est. delivery in ${order.estimatedDeliveryMinutes} mins`}
        </span>
        <Link
          to={`/orders/${order.id}`}
          className="inline-flex items-center gap-1 text-xs font-bold text-orange-600 hover:text-orange-700 dark:text-orange-400"
        >
          Track Order <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </Card>
  );
}
