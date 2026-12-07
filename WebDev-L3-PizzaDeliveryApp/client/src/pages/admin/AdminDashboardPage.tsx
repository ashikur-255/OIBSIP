import { useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  ChefHat,
  ClipboardList,
  DollarSign,
  PackageCheck,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { Badge, Button, Card, Spinner } from '@/components/common';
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
import { cn } from '@/utils/cn';
import type { OrderStatus } from '@/types';

export function AdminDashboardPage() {
  const dispatch = useAppDispatch();
  const { allOrders, loading: ordersLoading } = useAppSelector((s) => s.orders);
  const { items: inventoryItems, alerts } = useAppSelector((s) => s.inventory);
  const { pizzas } = useAppSelector((s) => s.pizza);
  const { showToast } = useToast();

  useEffect(() => {
    dispatch(fetchAllOrdersThunk());
    dispatch(fetchInventoryThunk());
    if (pizzas.length === 0) {
      dispatch(fetchPizzasThunk());
    }
  }, [dispatch, pizzas.length]);

  const analytics = useMemo(() => {
    const deliveredOrders = allOrders.filter((o) => o.status === 'DELIVERED');
    const activeOrders = allOrders.filter(
      (o) => o.status !== 'DELIVERED' && o.status !== 'CANCELLED'
    );
    const cancelledOrders = allOrders.filter((o) => o.status === 'CANCELLED');
    const nonCancelledOrders = allOrders.filter((o) => o.status !== 'CANCELLED');

    const deliveredRevenue = deliveredOrders.reduce((s, o) => s + o.totalAmount, 0);
    const activeRevenue = activeOrders.reduce((s, o) => s + o.totalAmount, 0);
    const totalRevenue = nonCancelledOrders.reduce((s, o) => s + o.totalAmount, 0);
    const cancelledAmount = cancelledOrders.reduce((s, o) => s + o.totalAmount, 0);

    // Estimate COGS & kitchen overhead (~34% of revenue + $1.50 packaging/prep per pie)
    const totalPies = nonCancelledOrders.reduce(
      (sum, o) => sum + o.items.reduce((acc, i) => acc + i.quantity, 0),
      0
    );
    const estimatedCogs = totalRevenue * 0.32 + totalPies * 1.4;
    // Cancelled prep waste impact ($2.50 per cancelled order)
    const cancelledLoss = cancelledOrders.length * 2.5;
    const totalCosts = estimatedCogs + cancelledLoss;
    const netProfit = totalRevenue - totalCosts;
    const profitMargin = totalRevenue > 0 ? (netProfit / totalRevenue) * 100 : 0;
    const isProfit = netProfit >= 0;

    const avgOrderValue =
      nonCancelledOrders.length > 0 ? totalRevenue / nonCancelledOrders.length : 0;
    const completionRate =
      allOrders.length > 0 ? Math.round((deliveredOrders.length / allOrders.length) * 100) : 0;

    // Stage breakdown
    const stages: { label: string; count: number; color: string }[] = [
      {
        label: 'Delivered (Completed)',
        count: deliveredOrders.length,
        color: 'bg-emerald-500',
      },
      {
        label: 'Sent to Delivery',
        count: allOrders.filter((o) => o.status === 'SENT_TO_DELIVERY').length,
        color: 'bg-sky-500',
      },
      {
        label: 'In the Kitchen',
        count: allOrders.filter((o) => o.status === 'IN_KITCHEN').length,
        color: 'bg-orange-500',
      },
      {
        label: 'Order Received',
        count: allOrders.filter((o) => o.status === 'ORDER_RECEIVED').length,
        color: 'bg-amber-500',
      },
      {
        label: 'Cancelled / Refunded',
        count: cancelledOrders.length,
        color: 'bg-red-500',
      },
    ];

    // Top selling pizzas
    const pizzaSales = new Map<string, { name: string; qty: number; revenue: number }>();
    for (const order of nonCancelledOrders) {
      for (const item of order.items) {
        const prev = pizzaSales.get(item.name) ?? { name: item.name, qty: 0, revenue: 0 };
        prev.qty += item.quantity;
        prev.revenue += item.totalPrice;
        pizzaSales.set(item.name, prev);
      }
    }
    const topPizzas = Array.from(pizzaSales.values())
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 4);

    const inventoryAssetValue = inventoryItems.reduce(
      (sum, item) => sum + item.stock * item.unitCost,
      0
    );

    return {
      deliveredCount: deliveredOrders.length,
      activeCount: activeOrders.length,
      cancelledCount: cancelledOrders.length,
      totalCount: allOrders.length,
      deliveredRevenue,
      activeRevenue,
      totalRevenue,
      cancelledAmount,
      totalCosts,
      netProfit,
      profitMargin,
      isProfit,
      avgOrderValue,
      completionRate,
      stages,
      topPizzas,
      inventoryAssetValue,
    };
  }, [allOrders, inventoryItems]);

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
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold tracking-wider text-orange-600 uppercase">
            Paradise of Pizza • Executive Console
          </p>
          <h1 className="font-display mt-1 text-3xl font-bold text-stone-900 dark:text-white">
            Business &amp; Kitchen Overview
          </h1>
          <p className="mt-1 text-sm text-stone-500">
            Real-time profit &amp; loss, completed deliveries, revenue breakdown, and oven queue.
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

      {/* Profit & Loss Executive Banner */}
      <div
        className={cn(
          'relative overflow-hidden rounded-3xl border p-6 text-white shadow-sm',
          analytics.isProfit
            ? 'border-emerald-800/40 bg-gradient-to-r from-stone-900 via-stone-900 to-emerald-950'
            : 'border-red-800/40 bg-gradient-to-r from-stone-900 via-stone-900 to-red-950'
        )}
      >
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <span
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold uppercase',
                  analytics.isProfit
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : 'bg-red-500/20 text-red-300'
                )}
              >
                {analytics.isProfit ? (
                  <TrendingUp className="h-3.5 w-3.5" />
                ) : (
                  <TrendingDown className="h-3.5 w-3.5" />
                )}
                {analytics.isProfit ? 'Business in Profit' : 'Business at Loss'}
              </span>
              <span className="text-xs text-stone-400">
                Margin: {analytics.profitMargin.toFixed(1)}%
              </span>
            </div>
            <h2 className="font-display text-3xl font-bold sm:text-4xl">
              {analytics.isProfit ? '+' : '-'}
              {formatCurrency(Math.abs(analytics.netProfit))}{' '}
              <span className="text-base font-normal text-stone-300">estimated net profit</span>
            </h2>
            <p className="text-xs text-stone-300">
              Generated {formatCurrency(analytics.totalRevenue)} across{' '}
              {analytics.totalCount - analytics.cancelledCount} active/completed orders (
              {analytics.deliveredCount} deliveries completed).
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 sm:gap-4">
            <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 backdrop-blur-xs">
              <p className="text-[11px] font-semibold text-stone-400 uppercase">Delivered Rev</p>
              <p className="mt-1 text-lg font-bold text-emerald-300">
                {formatCurrency(analytics.deliveredRevenue)}
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 backdrop-blur-xs">
              <p className="text-[11px] font-semibold text-stone-400 uppercase">Est. Costs</p>
              <p className="mt-1 text-lg font-bold text-amber-300">
                {formatCurrency(analytics.totalCosts)}
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 backdrop-blur-xs">
              <p className="text-[11px] font-semibold text-stone-400 uppercase">Stock Value</p>
              <p className="mt-1 text-lg font-bold text-sky-300">
                {formatCurrency(analytics.inventoryAssetValue)}
              </p>
            </div>
          </div>
        </div>
      </div>

      <LowStockAlertBanner alerts={alerts} />

      {/* Primary KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatsCard
          label="Total Revenue Generated"
          value={formatCurrency(analytics.totalRevenue)}
          badgeText={`${formatCurrency(analytics.avgOrderValue)} AOV`}
          badgeVariant="orange"
          hint={`${formatCurrency(analytics.deliveredRevenue)} delivered • ${formatCurrency(analytics.activeRevenue)} in progress`}
          icon={<DollarSign className="h-5 w-5" />}
          accent="emerald"
        />
        <StatsCard
          label="Net Profit / Loss"
          value={`${analytics.isProfit ? '+' : '-'}${formatCurrency(Math.abs(analytics.netProfit))}`}
          badgeText={analytics.isProfit ? 'Profit' : 'Loss'}
          badgeVariant={analytics.isProfit ? 'emerald' : 'red'}
          hint={`${analytics.profitMargin.toFixed(1)}% net margin after ingredient & prep costs`}
          icon={
            analytics.isProfit ? (
              <TrendingUp className="h-5 w-5" />
            ) : (
              <TrendingDown className="h-5 w-5" />
            )
          }
          accent={analytics.isProfit ? 'emerald' : 'red'}
        />
        <StatsCard
          label="Deliveries Completed"
          value={`${analytics.deliveredCount} / ${analytics.totalCount}`}
          badgeText={`${analytics.completionRate}%`}
          badgeVariant="sky"
          hint={`${analytics.cancelledCount} cancelled (${formatCurrency(analytics.cancelledAmount)} refunded)`}
          icon={<PackageCheck className="h-5 w-5" />}
          accent="sky"
        />
        <StatsCard
          label="Active Kitchen Queue"
          value={analytics.activeCount}
          badgeText={`${alerts.length} alerts`}
          badgeVariant={alerts.length > 0 ? 'amber' : 'emerald'}
          hint={`${pizzas.length} signature pizzas live on storefront`}
          icon={<ChefHat className="h-5 w-5" />}
          accent="orange"
        />
      </div>

      {/* Analytics Split Row */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Order Pipeline Breakdown */}
        <Card className="space-y-4 p-6 lg:col-span-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-lg font-bold text-stone-900 dark:text-white">
                Delivery &amp; Order Pipeline
              </h2>
              <p className="text-xs text-stone-500">Live breakdown across all order stages</p>
            </div>
            <Badge variant="green">
              <CheckCircle2 className="h-3.5 w-3.5" /> {analytics.deliveredCount} Delivered
            </Badge>
          </div>

          <div className="space-y-3.5 pt-1">
            {analytics.stages.map((stage) => {
              const pct =
                analytics.totalCount > 0
                  ? Math.round((stage.count / analytics.totalCount) * 100)
                  : 0;
              return (
                <div key={stage.label} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-stone-700 dark:text-stone-300">
                      {stage.label}
                    </span>
                    <span className="font-bold text-stone-900 dark:text-white">
                      {stage.count} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-stone-100 dark:bg-stone-800">
                    <div
                      className={cn('h-full rounded-full transition-all', stage.color)}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        {/* Top Performing Pizzas */}
        <Card className="space-y-4 p-6 lg:col-span-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-lg font-bold text-stone-900 dark:text-white">
                Top Revenue Pizzas
              </h2>
              <p className="text-xs text-stone-500">Best-selling pies excluding cancelled orders</p>
            </div>
            <Link
              to="/admin/pizzas"
              className="text-xs font-bold text-orange-600 hover:underline"
            >
              Manage Catalog →
            </Link>
          </div>

          {analytics.topPizzas.length === 0 ? (
            <p className="py-8 text-center text-sm text-stone-500">
              No completed or active pizza sales recorded yet.
            </p>
          ) : (
            <div className="divide-y divide-stone-100 dark:divide-stone-800">
              {analytics.topPizzas.map((item, idx) => (
                <div
                  key={item.name}
                  className="flex items-center justify-between py-3 first:pt-0 last:pb-0"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-orange-100 text-xs font-bold text-orange-700 dark:bg-orange-950/60 dark:text-orange-300">
                      #{idx + 1}
                    </span>
                    <div>
                      <p className="text-sm font-bold text-stone-900 dark:text-white">
                        {item.name}
                      </p>
                      <p className="text-xs text-stone-500">{item.qty} pie(s) sold</p>
                    </div>
                  </div>
                  <span className="text-sm font-extrabold text-emerald-600 dark:text-emerald-400">
                    {formatCurrency(item.revenue)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Recent Orders */}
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
