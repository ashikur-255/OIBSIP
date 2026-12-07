import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Ban, MapPin, Play, Radio } from 'lucide-react';
import { Badge, Button, Card, Spinner } from '@/components/common';
import { OrderStatusTracker } from '@/components/order';
import {
  cancelOrderThunk,
  fetchOrderByIdThunk,
  updateOrderStatusThunk,
} from '@/features/orders/orderSlice';
import { useToast } from '@/context';
import { useAppDispatch, useAppSelector } from '@/store';
import { formatCurrency } from '@/utils/currency';
import { formatDateTime } from '@/utils/date';
import { ORDER_STATUS_FLOW, USE_MOCK_API } from '@/utils/constants';

export function OrderTrackingPage() {
  const { id = '' } = useParams();
  const dispatch = useAppDispatch();
  const { activeOrder, loading, error } = useAppSelector((s) => s.orders);
  const { showToast } = useToast();
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    if (id) {
      dispatch(fetchOrderByIdThunk(id));
    }
  }, [id, dispatch]);

  const handleAdvanceDemoStage = async () => {
    if (!activeOrder) return;
    const idx = ORDER_STATUS_FLOW.findIndex((s) => s.status === activeOrder.status);
    if (idx === -1 || idx >= ORDER_STATUS_FLOW.length - 1) return;
    const nextStatus = ORDER_STATUS_FLOW[idx + 1].status;
    await dispatch(
      updateOrderStatusThunk({
        orderId: activeOrder.id,
        status: nextStatus,
        note: 'Live kitchen progression',
      })
    );
  };

  const handleCancelOrder = async () => {
    if (!activeOrder) return;
    setCancelling(true);
    try {
      const res = await dispatch(
        cancelOrderThunk({
          orderId: activeOrder.id,
          reason: 'Cancelled by customer prior to dispatch',
        })
      );
      if (cancelOrderThunk.fulfilled.match(res)) {
        showToast({
          title: `Order ${activeOrder.orderNumber} Cancelled`,
          description: 'Your order has been cancelled and stock has been restored.',
          variant: 'info',
        });
      } else {
        showToast({
          title: 'Cannot cancel order',
          description: String(res.payload ?? 'Order is already out for delivery.'),
          variant: 'error',
        });
      }
    } finally {
      setCancelling(false);
    }
  };

  if (loading && !activeOrder) {
    return <Spinner label="Connecting to live kitchen feed..." />;
  }

  if (error || !activeOrder) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <p className="font-display text-2xl font-bold">Order not found</p>
        <p className="mt-2 text-sm text-stone-500">{error}</p>
        <Link to="/orders" className="mt-6 inline-block">
          <Button>Back to My Orders</Button>
        </Link>
      </div>
    );
  }

  const canAdvanceDemo =
    USE_MOCK_API && activeOrder.status !== 'DELIVERED' && activeOrder.status !== 'CANCELLED';
  const canCancel =
    activeOrder.status === 'ORDER_RECEIVED' || activeOrder.status === 'IN_KITCHEN';
  const isLockedForCancel =
    activeOrder.status === 'SENT_TO_DELIVERY' || activeOrder.status === 'DELIVERED';

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            to="/orders"
            className="mb-2 inline-flex items-center gap-1.5 text-xs font-semibold text-stone-500 hover:text-orange-600"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to My Orders
          </Link>
          <div className="flex items-center gap-3">
            <h1 className="font-display text-3xl font-bold text-stone-900 dark:text-white">
              Order {activeOrder.orderNumber}
            </h1>
            <Badge variant="orange">
              <Radio className="h-3 w-3" /> Live Tracking
            </Badge>
          </div>
          <p className="mt-1 text-xs text-stone-500">
            Placed {formatDateTime(activeOrder.createdAt)} •{' '}
            {activeOrder.status === 'DELIVERED'
              ? 'Delivered'
              : activeOrder.status === 'CANCELLED'
                ? 'Cancelled'
                : `Estimated arrival in ~${activeOrder.estimatedDeliveryMinutes} mins`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {canCancel && (
            <Button
              variant="danger"
              size="sm"
              isLoading={cancelling}
              onClick={handleCancelOrder}
              leftIcon={<Ban className="h-3.5 w-3.5" />}
            >
              Cancel Order
            </Button>
          )}
          {isLockedForCancel && (
            <span className="rounded-xl border border-stone-200 bg-stone-100 px-3 py-1.5 text-xs font-semibold text-stone-500 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-400">
              Cancellation locked (out for delivery)
            </span>
          )}
          {canAdvanceDemo && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleAdvanceDemoStage}
              leftIcon={<Play className="h-3.5 w-3.5 text-orange-600" />}
            >
              Simulate Next Kitchen Stage
            </Button>
          )}
        </div>
      </div>

      <OrderStatusTracker order={activeOrder} />

      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="space-y-4 p-6 lg:col-span-7">
          <h2 className="font-display text-lg font-bold">Items in Your Order</h2>
          <div className="divide-y divide-stone-100 dark:divide-stone-800">
            {activeOrder.items.map((item) => (
              <div key={item.id} className="flex justify-between py-3 first:pt-0 last:pb-0">
                <div>
                  <p className="text-sm font-bold">
                    {item.quantity}x {item.name} ({item.size})
                  </p>
                  {item.customSummary && (
                    <p className="mt-0.5 text-xs text-stone-500">
                      {item.customSummary.baseName} • {item.customSummary.sauceName} •{' '}
                      {item.customSummary.cheeseName}
                      {item.customSummary.toppingNames.length > 0 &&
                        ` • ${item.customSummary.toppingNames.join(', ')}`}
                    </p>
                  )}
                </div>
                <span className="text-sm font-bold">{formatCurrency(item.totalPrice)}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card className="space-y-4 p-6 lg:col-span-5">
          <h2 className="font-display text-lg font-bold">Delivery &amp; Receipt</h2>
          <div className="flex items-start gap-2.5 rounded-xl bg-stone-50 p-3 text-xs text-stone-700 dark:bg-stone-800/60 dark:text-stone-300">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-orange-600" />
            <div>
              <p className="font-bold">{activeOrder.deliveryAddress.fullName}</p>
              <p>
                {activeOrder.deliveryAddress.street}
                {activeOrder.deliveryAddress.apartment &&
                  `, ${activeOrder.deliveryAddress.apartment}`}
              </p>
              <p>
                {activeOrder.deliveryAddress.city}, {activeOrder.deliveryAddress.state}{' '}
                {activeOrder.deliveryAddress.zipCode}
              </p>
            </div>
          </div>

          <div className="space-y-1.5 text-xs text-stone-600 dark:text-stone-400">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span>{formatCurrency(activeOrder.subtotal)}</span>
            </div>
            {activeOrder.discount > 0 && (
              <div className="flex justify-between text-emerald-600">
                <span>Discount</span>
                <span>-{formatCurrency(activeOrder.discount)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span>Tax</span>
              <span>{formatCurrency(activeOrder.tax)}</span>
            </div>
            <div className="flex justify-between">
              <span>Delivery</span>
              <span>
                {activeOrder.deliveryFee === 0 ? 'FREE' : formatCurrency(activeOrder.deliveryFee)}
              </span>
            </div>
            <div className="flex justify-between border-t border-stone-200 pt-2 text-base font-extrabold text-stone-900 dark:border-stone-800 dark:text-white">
              <span>Total Paid</span>
              <span>{formatCurrency(activeOrder.totalAmount)}</span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
