import { useEffect, useMemo, useState } from 'react';
import { ClipboardList } from 'lucide-react';
import { EmptyState, Spinner } from '@/components/common';
import { OrderQueueTable } from '@/components/admin';
import { fetchAllOrdersThunk, updateOrderStatusThunk } from '@/features/orders/orderSlice';
import { useToast } from '@/context';
import { useAppDispatch, useAppSelector } from '@/store';
import { cn } from '@/utils/cn';
import type { OrderStatus } from '@/types';

const FILTERS: { value: OrderStatus | 'ALL'; label: string }[] = [
  { value: 'ALL', label: 'All Orders' },
  { value: 'ORDER_RECEIVED', label: 'Order Received' },
  { value: 'IN_KITCHEN', label: 'In Kitchen' },
  { value: 'SENT_TO_DELIVERY', label: 'Sent to Delivery' },
  { value: 'DELIVERED', label: 'Delivered' },
];

export function AdminOrdersPage() {
  const dispatch = useAppDispatch();
  const { allOrders, loading } = useAppSelector((s) => s.orders);
  const { showToast } = useToast();
  const [filter, setFilter] = useState<OrderStatus | 'ALL'>('ALL');

  useEffect(() => {
    dispatch(fetchAllOrdersThunk());
  }, [dispatch]);

  const filtered = useMemo(
    () => (filter === 'ALL' ? allOrders : allOrders.filter((o) => o.status === filter)),
    [allOrders, filter]
  );

  const handleStatusChange = async (orderId: string, status: OrderStatus) => {
    const res = await dispatch(updateOrderStatusThunk({ orderId, status }));
    if (updateOrderStatusThunk.fulfilled.match(res)) {
      showToast({
        title: `Order ${res.payload.orderNumber} updated`,
        description: `Status changed to ${status.replace(/_/g, ' ')}`,
        variant: 'success',
      });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-stone-900 dark:text-white">
          Order Queue Management
        </h1>
        <p className="mt-1 text-sm text-stone-500">
          Transition orders across kitchen stages; customers receive instant live updates.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.value}
            type="button"
            onClick={() => setFilter(f.value)}
            className={cn(
              'cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition',
              filter === f.value
                ? 'bg-orange-600 text-white'
                : 'bg-white text-stone-600 hover:bg-stone-100 dark:bg-stone-900 dark:text-stone-300'
            )}
          >
            {f.label}
          </button>
        ))}
      </div>

      {loading && allOrders.length === 0 ? (
        <Spinner label="Loading orders..." />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<ClipboardList className="h-6 w-6" />}
          title="No orders in this stage"
          description="Select another stage filter or wait for incoming customer orders."
        />
      ) : (
        <OrderQueueTable orders={filtered} onStatusChange={handleStatusChange} />
      )}
    </div>
  );
}
