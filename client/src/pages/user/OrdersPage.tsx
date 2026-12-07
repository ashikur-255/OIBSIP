import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ClipboardList } from 'lucide-react';
import { Button, EmptyState, Spinner } from '@/components/common';
import { OrderCard } from '@/components/order';
import { fetchMyOrdersThunk } from '@/features/orders/orderSlice';
import { useAuth } from '@/hooks';
import { useAppDispatch, useAppSelector } from '@/store';

export function OrdersPage() {
  const { actor } = useAuth();
  const dispatch = useAppDispatch();
  const { myOrders, loading } = useAppSelector((s) => s.orders);

  useEffect(() => {
    if (actor?.id) {
      dispatch(fetchMyOrdersThunk(actor.id));
    }
  }, [actor?.id, dispatch]);

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-stone-900 dark:text-white">
            My Orders
          </h1>
          <p className="mt-1 text-sm text-stone-500">
            Track live kitchen status and review past pizza orders.
          </p>
        </div>
        <Link to="/menu">
          <Button variant="outline">Order Another Pie</Button>
        </Link>
      </div>

      {loading && myOrders.length === 0 ? (
        <Spinner label="Fetching your orders..." />
      ) : myOrders.length === 0 ? (
        <EmptyState
          icon={<ClipboardList className="h-6 w-6" />}
          title="No orders yet"
          description="Your upcoming and past orders will appear here once placed."
          action={
            <Link to="/menu">
              <Button>Explore Menu</Button>
            </Link>
          }
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {myOrders.map((order) => (
            <OrderCard key={order.id} order={order} />
          ))}
        </div>
      )}
    </div>
  );
}
