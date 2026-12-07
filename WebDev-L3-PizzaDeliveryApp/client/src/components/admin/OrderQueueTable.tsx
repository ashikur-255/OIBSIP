import { Ban } from 'lucide-react';
import { Badge, Button } from '@/components/common';
import { formatCurrency } from '@/utils/currency';
import { formatRelativeTime } from '@/utils/date';
import type { Order, OrderStatus } from '@/types';

const STATUS_OPTIONS: { value: OrderStatus; label: string }[] = [
  { value: 'ORDER_RECEIVED', label: 'Order Received' },
  { value: 'IN_KITCHEN', label: 'In the Kitchen' },
  { value: 'SENT_TO_DELIVERY', label: 'Sent to Delivery' },
  { value: 'DELIVERED', label: 'Delivered' },
];

const BADGE_VARIANT: Record<OrderStatus, 'amber' | 'orange' | 'blue' | 'green' | 'red'> = {
  ORDER_RECEIVED: 'amber',
  IN_KITCHEN: 'orange',
  SENT_TO_DELIVERY: 'blue',
  DELIVERED: 'green',
  CANCELLED: 'red',
};

interface OrderQueueTableProps {
  orders: Order[];
  onStatusChange: (orderId: string, status: OrderStatus) => Promise<void>;
  onCancelOrder?: (orderId: string) => Promise<void>;
}

export function OrderQueueTable({
  orders,
  onStatusChange,
  onCancelOrder,
}: OrderQueueTableProps) {
  return (
    <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-900">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-stone-200 bg-stone-50 text-xs font-bold tracking-wide text-stone-500 uppercase dark:border-stone-800 dark:bg-stone-950/60 dark:text-stone-400">
            <tr>
              <th className="px-5 py-3.5">Order</th>
              <th className="px-5 py-3.5">Customer</th>
              <th className="px-5 py-3.5">Items</th>
              <th className="px-5 py-3.5">Total</th>
              <th className="px-5 py-3.5">Status</th>
              <th className="px-5 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100 dark:divide-stone-800">
            {orders.map((order) => {
              const canCancel =
                order.status === 'ORDER_RECEIVED' || order.status === 'IN_KITCHEN';

              return (
                <tr key={order.id} className="hover:bg-stone-50/70 dark:hover:bg-stone-800/40">
                  <td className="px-5 py-4">
                    <p className="font-bold text-stone-900 dark:text-white">{order.orderNumber}</p>
                    <p className="text-xs text-stone-500">{formatRelativeTime(order.createdAt)}</p>
                  </td>
                  <td className="px-5 py-4">
                    <p className="font-medium text-stone-900 dark:text-stone-100">
                      {order.customerName}
                    </p>
                    <p className="text-xs text-stone-500">
                      {order.deliveryAddress.street}, {order.deliveryAddress.city}
                    </p>
                  </td>
                  <td className="px-5 py-4 text-xs text-stone-600 dark:text-stone-300">
                    {order.items.map((item) => (
                      <div key={item.id}>
                        {item.quantity}x {item.name} ({item.size})
                      </div>
                    ))}
                  </td>
                  <td className="px-5 py-4 font-bold text-stone-900 dark:text-white">
                    {formatCurrency(order.totalAmount)}
                  </td>
                  <td className="px-5 py-4">
                    <Badge variant={BADGE_VARIANT[order.status]}>
                      {order.status.replace(/_/g, ' ')}
                    </Badge>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <div className="inline-flex items-center justify-end gap-2">
                      {order.status !== 'CANCELLED' && (
                        <select
                          value={order.status}
                          onChange={(e) => onStatusChange(order.id, e.target.value as OrderStatus)}
                          className="rounded-xl border border-stone-200 bg-white px-3 py-1.5 text-xs font-semibold text-stone-800 focus:border-orange-500 focus:outline-none dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100"
                          aria-label={`Change status for ${order.orderNumber}`}
                        >
                          {STATUS_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      )}

                      {onCancelOrder && (
                        <Button
                          type="button"
                          size="sm"
                          variant={canCancel ? 'danger' : 'outline'}
                          disabled={!canCancel}
                          onClick={() => onCancelOrder(order.id)}
                          title={
                            canCancel
                              ? 'Cancel order & restore stock'
                              : 'Cannot cancel once sent to delivery'
                          }
                          leftIcon={<Ban className="h-3.5 w-3.5" />}
                        >
                          {order.status === 'CANCELLED' ? 'Cancelled' : 'Cancel'}
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
