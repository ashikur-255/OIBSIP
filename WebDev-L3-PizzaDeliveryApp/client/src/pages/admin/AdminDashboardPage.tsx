import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, ChefHat, ClipboardList, DollarSign, Pizza } from 'lucide-react';
import { Button, Spinner } from '@/components/common';
import { LowStockAlertBanner, OrderQueueTable, StatsCard } from '@/components/admin';
import {
  cancelOrderThunk,
  fetchAllOrdersThunk,
  updateOrderStatusThunk,
} from '@/features/orders/orderSlice';
import { fetchInventoryThunk } from '@/features/inventory/inventorySlice';
import { fetchPizzasThunk } from '@/features/pizza/pizzaSlice';
import { useToast } from '@/context';
import { useAppDispatch, useAppSelector } from '@/store';
import { formatCurrency } from '@/utils/currency';
import type { OrderStatus } from '@/types';

export function AdminDashboardPage() {
  const dispatch = useAppDispatch();
  const { allOrders, loading: ordersLoading } = useAppSelector((s) => s.orders);
  const { alerts } = useAppSelector((s) => s.inventory);
  const { pizzas } = useAppSelector((s) => s.pizza);
  const { showToast } = useToast();

  useEffect(() => {
    dispatch(fetchAllOrdersThunk());
    dispatch(fetchInventoryThunk());
    if (pizzas.length === 0) {
      dispatch(fetchPizzasThunk());
    }
  }, [dispatch, pizzas.length]);

  const totalRevenue = allOrders.reduce((sum, o) => sum + o.totalAmount, 0);
  const activeOrders = allOrders.filter(
    (o) => o.status !== 'DELIVERED' && o.status !== 'CANCELLED'
  );

  const handleStatusChange = async (orderId: string, status: OrderStatus) => {
    const res = await dispatch(updateOrderStatusThunk({ orderId, status }));
    if (updateOrderStatusThunk.fulfilled.match(res)) {
      showToast({
        title: `Order ${res.payload.orderNumber} updated`,
        description: `Moved to ${status.replace(/_/g, ' ')}`,
        variant: 'success',
      });
    }
  };

  const handleCancelOrder = async (orderId: string) => {
    const res = await dispatch(
      cancelOrderThunk({ orderId, reason: 'Cancelled by kitchen admin' })
    );
    if (cancelOrderThunk.fulfilled.match(res)) {
      dispatch(fetchInventoryThunk());
      showToast({
        title: `Order ${res.payload.orderNumber} Cancelled`,
        description: 'Order cancelled and deducted stock restored.',
        variant: 'info',
      });
    } else {
      showToast({
        title: 'Cannot cancel order',
        description: String(res.payload ?? 'Orders sent to delivery cannot be cancelled.'),
        variant: 'error',
      });
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-stone-900 dark:text-white">
            Kitchen Operations Overview
          </h1>
          <p className="mt-1 text-sm text-stone-500">
            Live order queue, ingredient stock health, and storefront metrics.
          </p>
        </div>
        <div className="flex gap-2">
          <Link to="/admin/inventory">
            <Button variant="outline">Manage Inventory</Button>
          </Link>
          <Link to="/admin/orders">
            <Button>Full Order Queue</Button>
          </Link>
        </div>
      </div>

      <LowStockAlertBanner alerts={alerts} />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatsCard
          label="Gross Revenue"
          value={formatCurrency(totalRevenue)}
          hint={`${allOrders.length} total orders`}
          icon={<DollarSign className="h-5 w-5" />}
          accent="emerald"
        />
        <StatsCard
          label="Active Kitchen Queue"
          value={activeOrders.length}
          hint="Orders in progress"
          icon={<ChefHat className="h-5 w-5" />}
          accent="orange"
        />
        <StatsCard
          label="Low Stock Alerts"
          value={alerts.length}
          hint="Below threshold (< 20)"
          icon={<AlertTriangle className="h-5 w-5" />}
          accent="amber"
        />
        <StatsCard
          label="Signature Pizzas"
          value={pizzas.length}
          hint="Live on storefront"
          icon={<Pizza className="h-5 w-5" />}
          accent="sky"
        />
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display flex items-center gap-2 text-xl font-bold">
            <ClipboardList className="h-5 w-5 text-orange-600" />
            Recent Orders
          </h2>
          <Link to="/admin/orders" className="text-xs font-bold text-orange-600 hover:underline">
            View all orders →
          </Link>
        </div>

        {ordersLoading && allOrders.length === 0 ? (
          <Spinner label="Loading kitchen queue..." />
        ) : (
          <OrderQueueTable
            orders={allOrders.slice(0, 6)}
            onStatusChange={handleStatusChange}
            onCancelOrder={handleCancelOrder}
          />
        )}
      </div>
    </div>
  );
}
