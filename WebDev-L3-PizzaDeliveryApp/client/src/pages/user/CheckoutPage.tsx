import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Building2, CreditCard, MapPin, ShieldCheck, Smartphone } from 'lucide-react';
import { Button, Card, EmptyState, Input } from '@/components/common';
import { PaymentModal } from '@/components/order';
import { createOrderThunk } from '@/features/orders/orderSlice';
import { fetchBuilderIngredientsThunk } from '@/features/pizza/pizzaSlice';
import {
  createPaymentIntentThunk,
  resetPaymentState,
  verifyPaymentThunk,
} from '@/features/payments/paymentSlice';
import { useAuth, useCart } from '@/hooks';
import { useToast } from '@/context';
import { useAppDispatch, useAppSelector } from '@/store';
import { formatCurrency } from '@/utils/currency';
import { cn } from '@/utils/cn';
import type { PaymentMethod, User } from '@/types';

export function CheckoutPage() {
  const { actor } = useAuth();
  const user = actor?.role === 'user' ? (actor as User) : null;
  const defaultAddress =
    user?.addresses?.find((a) => a.isDefault) ?? user?.addresses?.[0];

  const { items, promoCode, totals, clear } = useCart();
  const { currentIntent, processing } = useAppSelector((s) => s.payments);
  const { loading: placingOrder } = useAppSelector((s) => s.orders);
  const dispatch = useAppDispatch();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState(actor?.name ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '+1 (555) 234-8910');
  const [street, setStreet] = useState(defaultAddress?.street ?? '');
  const [apartment, setApartment] = useState(defaultAddress?.apartment ?? '');
  const [city, setCity] = useState(defaultAddress?.city ?? 'Brooklyn');
  const [state, setState] = useState(defaultAddress?.state ?? 'NY');
  const [zipCode, setZipCode] = useState(defaultAddress?.zipCode ?? '11201');
  const [instructions, setInstructions] = useState('');
  const [method, setMethod] = useState<PaymentMethod>('RAZORPAY_UPI');
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <EmptyState
          icon={<MapPin className="h-6 w-6" />}
          title="Nothing in your pizza box yet"
          description="Add a signature pizza or build your own before checking out."
          action={
            <Link to="/menu">
              <Button>Browse Menu</Button>
            </Link>
          }
        />
      </div>
    );
  }

  const placeOrderWithPaymentId = async (paymentId: string) => {
    if (!actor) return;
    const orderRes = await dispatch(
      createOrderThunk({
        payload: {
          items,
          promoCode: promoCode || undefined,
          paymentId,
          deliveryAddress: {
            fullName,
            phone,
            street,
            apartment,
            city,
            state,
            zipCode,
            deliveryInstructions: instructions,
          },
        },
        actor: {
          id: actor.id,
          name: actor.name,
          email: actor.email,
        },
      })
    );

    if (createOrderThunk.fulfilled.match(orderRes)) {
      clear();
      dispatch(resetPaymentState());
      dispatch(fetchBuilderIngredientsThunk());
      setPaymentModalOpen(false);
      showToast({
        title: `Order ${orderRes.payload.orderNumber} Confirmed!`,
        description: 'Your pizza ticket is now in the kitchen.',
        variant: 'success',
      });
      navigate(`/orders/${orderRes.payload.id}`);
    } else {
      showToast({
        title: 'Could not place order',
        description: String(orderRes.payload ?? 'Please try again.'),
        variant: 'error',
      });
    }
  };

  const handleCheckoutSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!actor) return;

    const intentRes = await dispatch(
      createPaymentIntentThunk({
        payload: { amount: totals.total, method },
        userId: actor.id,
      })
    );

    if (createPaymentIntentThunk.fulfilled.match(intentRes)) {
      if (method === 'CASH_ON_DELIVERY') {
        await placeOrderWithPaymentId(intentRes.payload.id);
      } else {
        setPaymentModalOpen(true);
      }
    }
  };

  const handleConfirmPayment = async (simulateFailure = false) => {
    if (!currentIntent) return;
    const verifyRes = await dispatch(
      verifyPaymentThunk({
        paymentId: currentIntent.id,
        gatewayOrderId: currentIntent.gatewayOrderId,
        gatewayPaymentId: `gw_pay_${Date.now()}`,
        gatewaySignature: `sig_${Math.random().toString(36).slice(2)}`,
        simulateFailure,
      })
    );

    if (verifyPaymentThunk.fulfilled.match(verifyRes)) {
      await placeOrderWithPaymentId(verifyRes.payload.id);
    } else {
      showToast({
        title: 'Payment Declined',
        description: String(verifyRes.payload ?? 'Please retry or choose Cash on Delivery.'),
        variant: 'error',
      });
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <div>
        <h1 className="font-display text-3xl font-bold text-stone-900 dark:text-white">
          Checkout &amp; Delivery
        </h1>
        <p className="mt-1 text-sm text-stone-500">
          Confirm where our courier should bring your wood-fired pizzas.
        </p>
      </div>

      <form onSubmit={handleCheckoutSubmit} className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <Card className="space-y-4 p-6">
            <h2 className="font-display text-xl font-bold">Delivery Address</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Recipient Name"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
              <Input
                label="Contact Phone"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>

            <Input
              label="Street Address"
              required
              value={street}
              onChange={(e) => setStreet(e.target.value)}
              placeholder="742 Evergreen Terrace"
            />

            <div className="grid gap-4 sm:grid-cols-4">
              <Input
                label="Apt / Suite"
                value={apartment}
                onChange={(e) => setApartment(e.target.value)}
                placeholder="Apt 4B"
              />
              <Input
                label="City"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
              />
              <Input
                label="State"
                required
                value={state}
                onChange={(e) => setState(e.target.value)}
              />
              <Input
                label="ZIP"
                required
                value={zipCode}
                onChange={(e) => setZipCode(e.target.value)}
              />
            </div>

            <Input
              label="Courier Instructions (Optional)"
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              placeholder="Gate code, call upon arrival, leave at lobby..."
            />
          </Card>

          <Card className="space-y-4 p-6">
            <h2 className="font-display text-xl font-bold">Payment Method</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {[
                {
                  id: 'RAZORPAY_UPI',
                  label: 'Razorpay UPI',
                  hint: 'Instant GPay / PhonePe / UPI',
                  icon: Smartphone,
                },
                {
                  id: 'CARD',
                  label: 'Credit / Debit Card',
                  hint: 'Visa, Mastercard, Amex',
                  icon: CreditCard,
                },
                {
                  id: 'NET_BANKING',
                  label: 'Net Banking',
                  hint: 'Direct bank transfer',
                  icon: Building2,
                },
                {
                  id: 'CASH_ON_DELIVERY',
                  label: 'Cash on Delivery',
                  hint: 'Pay courier at your door',
                  icon: ShieldCheck,
                },
              ].map((opt) => {
                const Icon = opt.icon;
                const active = method === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setMethod(opt.id as PaymentMethod)}
                    className={cn(
                      'flex cursor-pointer items-start gap-3 rounded-2xl border p-4 text-left transition',
                      active
                        ? 'border-orange-600 bg-orange-50/70 ring-2 ring-orange-500/20 dark:bg-orange-950/30'
                        : 'border-stone-200 hover:border-stone-300 dark:border-stone-800'
                    )}
                  >
                    <Icon className="mt-0.5 h-5 w-5 shrink-0 text-orange-600" />
                    <div>
                      <span className="block text-xs font-bold text-stone-900 dark:text-white">
                        {opt.label}
                      </span>
                      <span className="mt-0.5 block text-[11px] text-stone-500">{opt.hint}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </Card>
        </div>

        {/* Summary */}
        <div className="lg:col-span-5">
          <Card className="sticky top-22 space-y-5 p-6">
            <h2 className="font-display text-xl font-bold">Order Summary</h2>
            <div className="space-y-3 divide-y divide-stone-100 text-sm dark:divide-stone-800">
              {items.map((item) => (
                <div key={item.id} className="flex justify-between pt-2.5 first:pt-0">
                  <div>
                    <p className="font-semibold">
                      {item.quantity}x {item.name}
                    </p>
                    <p className="text-xs text-stone-500">{item.size}</p>
                  </div>
                  <span className="font-bold">{formatCurrency(item.unitPrice * item.quantity)}</span>
                </div>
              ))}
            </div>

            <div className="space-y-2 border-t border-stone-200 pt-4 text-sm dark:border-stone-800">
              <div className="flex justify-between text-stone-600 dark:text-stone-400">
                <span>Subtotal</span>
                <span>{formatCurrency(totals.subtotal)}</span>
              </div>
              {totals.discount > 0 && (
                <div className="flex justify-between font-semibold text-emerald-600">
                  <span>Discount ({promoCode})</span>
                  <span>-{formatCurrency(totals.discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-stone-600 dark:text-stone-400">
                <span>Tax (8%)</span>
                <span>{formatCurrency(totals.tax)}</span>
              </div>
              <div className="flex justify-between text-stone-600 dark:text-stone-400">
                <span>Delivery</span>
                <span>{totals.deliveryFee === 0 ? 'FREE' : formatCurrency(totals.deliveryFee)}</span>
              </div>
              <div className="flex justify-between border-t border-stone-200 pt-3 text-lg font-extrabold dark:border-stone-800">
                <span>Total Due</span>
                <span className="text-orange-600">{formatCurrency(totals.total)}</span>
              </div>
            </div>

            <Button
              type="submit"
              size="lg"
              isLoading={processing || placingOrder}
              className="w-full"
            >
              {method === 'CASH_ON_DELIVERY'
                ? `Place Order (${formatCurrency(totals.total)})`
                : `Pay ${formatCurrency(totals.total)}`}
            </Button>
          </Card>
        </div>
      </form>

      <PaymentModal
        isOpen={paymentModalOpen}
        onClose={() => setPaymentModalOpen(false)}
        intent={currentIntent}
        method={method}
        processing={processing || placingOrder}
        onConfirmPayment={handleConfirmPayment}
      />
    </div>
  );
}
