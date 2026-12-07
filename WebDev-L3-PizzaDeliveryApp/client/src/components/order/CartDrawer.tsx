import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Minus, Plus, ShoppingBag, Tag, Trash2, X } from 'lucide-react';
import { PizzaArtwork } from '@/assets/pizzaArtwork';
import { Button } from '@/components/common';
import { useCart } from '@/hooks';
import { formatCurrency } from '@/utils/currency';
import { PROMO_CODES, SIZE_LABELS } from '@/utils/constants';

export function CartDrawer() {
  const {
    items,
    promoCode,
    totals,
    isCartOpen,
    closeCart,
    updateQuantity,
    removeItem,
    applyPromo,
    removePromo,
  } = useCart();
  const [promoInput, setPromoInput] = useState('');
  const [promoError, setPromoError] = useState('');
  const navigate = useNavigate();

  if (!isCartOpen) return null;

  const handleApplyPromo = () => {
    const code = promoInput.trim().toUpperCase();
    if (!code) return;
    if (!PROMO_CODES[code]) {
      setPromoError('Invalid code. Try SLICE20 or FORNO10.');
      return;
    }
    setPromoError('');
    applyPromo(code);
    setPromoInput('');
  };

  const handleCheckout = () => {
    closeCart();
    navigate('/checkout');
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-stone-950/50 backdrop-blur-xs">
      <div className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl dark:bg-stone-900">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-stone-200 px-5 py-4 dark:border-stone-800">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-orange-600" />
            <h2 className="font-display text-lg font-bold text-stone-900 dark:text-white">
              Your Pizza Box
            </h2>
          </div>
          <button
            type="button"
            onClick={closeCart}
            className="rounded-lg p-1.5 text-stone-400 hover:bg-stone-100 hover:text-stone-700 dark:hover:bg-stone-800"
            aria-label="Close cart"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Free delivery progress */}
        {items.length > 0 && (
          <div className="border-b border-stone-200 bg-orange-50/70 px-5 py-2.5 text-xs font-medium text-orange-900 dark:border-stone-800 dark:bg-orange-950/30 dark:text-orange-200">
            {totals.freeDeliveryRemaining > 0
              ? `Add ${formatCurrency(totals.freeDeliveryRemaining)} more to unlock free delivery!`
              : 'You unlocked FREE wood-fired delivery!'}
          </div>
        )}

        {/* Items */}
        <div className="flex-1 space-y-3 overflow-y-auto p-5">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-stone-100 text-stone-400 dark:bg-stone-800">
                <ShoppingBag className="h-7 w-7" />
              </div>
              <p className="font-display text-base font-bold text-stone-900 dark:text-white">
                Your box is empty
              </p>
              <p className="mt-1 max-w-xs text-xs text-stone-500">
                Pick a signature pie from the menu or craft your own in the Pizza Studio.
              </p>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.id}
                className="flex gap-3 rounded-2xl border border-stone-200 p-3 dark:border-stone-800"
              >
                <div className="h-16 w-16 shrink-0 rounded-xl bg-amber-50 p-1.5 dark:bg-stone-800">
                  <PizzaArtwork
                    artworkKey={item.artworkKey ?? 'margherita'}
                    imageUrl={item.imageUrl}
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold text-stone-900 dark:text-white">
                        {item.name}
                      </p>
                      <p className="text-xs text-stone-500 dark:text-stone-400">
                        {SIZE_LABELS[item.size].label} ({SIZE_LABELS[item.size].inches})
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      className="rounded-md p-1 text-stone-400 hover:text-red-500"
                      aria-label={`Remove ${item.name}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  {item.customSummary && (
                    <p className="mt-1 text-[11px] text-stone-500 dark:text-stone-400">
                      {item.customSummary.baseName} • {item.customSummary.sauceName} •{' '}
                      {item.customSummary.cheeseName}
                      {item.customSummary.toppingNames.length > 0 &&
                        ` • ${item.customSummary.toppingNames.join(', ')}`}
                    </p>
                  )}

                  <div className="mt-2.5 flex items-center justify-between">
                    <div className="inline-flex items-center rounded-lg border border-stone-200 dark:border-stone-700">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        className="px-2 py-1 text-stone-600 hover:bg-stone-100 dark:text-stone-300 dark:hover:bg-stone-800"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="px-2.5 text-xs font-bold">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="px-2 py-1 text-stone-600 hover:bg-stone-100 dark:text-stone-300 dark:hover:bg-stone-800"
                        aria-label="Increase quantity"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <span className="text-sm font-bold text-stone-900 dark:text-white">
                      {formatCurrency(item.unitPrice * item.quantity)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer Totals */}
        {items.length > 0 && (
          <div className="space-y-4 border-t border-stone-200 bg-stone-50/70 p-5 dark:border-stone-800 dark:bg-stone-950/60">
            {/* Promo */}
            <div>
              {promoCode ? (
                <div className="flex items-center justify-between rounded-xl bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300">
                  <span className="flex items-center gap-1.5">
                    <Tag className="h-3.5 w-3.5" /> Promo {promoCode} applied
                  </span>
                  <button type="button" onClick={removePromo} className="underline">
                    Remove
                  </button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder="Promo code (try SLICE20)"
                    className="flex-1 rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs text-stone-900 focus:border-orange-500 focus:outline-none dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100"
                  />
                  <Button variant="outline" size="sm" onClick={handleApplyPromo}>
                    Apply
                  </Button>
                </div>
              )}
              {promoError && <p className="mt-1 text-xs text-red-600">{promoError}</p>}
            </div>

            <div className="space-y-1.5 text-xs text-stone-600 dark:text-stone-400">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>{formatCurrency(totals.subtotal)}</span>
              </div>
              {totals.discount > 0 && (
                <div className="flex justify-between font-semibold text-emerald-600">
                  <span>Promo Discount</span>
                  <span>-{formatCurrency(totals.discount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Estimated Tax (8%)</span>
                <span>{formatCurrency(totals.tax)}</span>
              </div>
              <div className="flex justify-between">
                <span>Delivery Fee</span>
                <span>{totals.deliveryFee === 0 ? 'FREE' : formatCurrency(totals.deliveryFee)}</span>
              </div>
              <div className="flex justify-between border-t border-stone-200 pt-2 text-base font-extrabold text-stone-900 dark:border-stone-800 dark:text-white">
                <span>Total</span>
                <span>{formatCurrency(totals.total)}</span>
              </div>
            </div>

            <Button onClick={handleCheckout} size="lg" className="w-full">
              Proceed to Checkout
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
