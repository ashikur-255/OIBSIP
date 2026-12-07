import { useState } from 'react';
import { CreditCard, Lock, ShieldCheck, Smartphone } from 'lucide-react';
import { Button, Modal } from '@/components/common';
import { formatCurrency } from '@/utils/currency';
import type { PaymentIntent, PaymentMethod } from '@/types';

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  intent: PaymentIntent | null;
  method: PaymentMethod;
  processing: boolean;
  onConfirmPayment: (simulateFailure?: boolean) => Promise<void>;
}

export function PaymentModal({
  isOpen,
  onClose,
  intent,
  method,
  processing,
  onConfirmPayment,
}: PaymentModalProps) {
  const [upiId, setUpiId] = useState('elena@okaxis');

  if (!intent) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Paradise of Pizza Checkout"
      subtitle={`Gateway Order: ${intent.gatewayOrderId}`}
    >
      <div className="space-y-5">
        <div className="flex items-center justify-between rounded-2xl bg-stone-900 p-4 text-white dark:bg-stone-800">
          <div>
            <p className="text-xs text-stone-300">Payable Amount</p>
            <p className="font-display text-2xl font-bold">{formatCurrency(intent.amount)}</p>
          </div>
          <div className="flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-300">
            <ShieldCheck className="h-4 w-4" /> Test Mode
          </div>
        </div>

        <div className="rounded-2xl border border-stone-200 p-4 dark:border-stone-800">
          <div className="flex items-center gap-2 text-sm font-bold text-stone-900 dark:text-white">
            {method === 'RAZORPAY_UPI' ? (
              <Smartphone className="h-4 w-4 text-orange-600" />
            ) : (
              <CreditCard className="h-4 w-4 text-orange-600" />
            )}
            <span>
              {method === 'RAZORPAY_UPI'
                ? 'Razorpay UPI Instant Pay'
                : method === 'CARD'
                  ? 'Credit / Debit Card (Test •••• 4242)'
                  : 'Net Banking Test Flow'}
            </span>
          </div>

          {method === 'RAZORPAY_UPI' && (
            <div className="mt-3">
              <label className="block text-xs font-semibold text-stone-600 dark:text-stone-400">
                Test UPI ID
              </label>
              <input
                type="text"
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
                className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm dark:border-stone-700 dark:bg-stone-950"
              />
            </div>
          )}

          <p className="mt-3 flex items-center gap-1.5 text-xs text-stone-500">
            <Lock className="h-3.5 w-3.5" /> Simulated Razorpay/Stripe verification signature.
          </p>
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row">
          <Button
            onClick={() => onConfirmPayment(false)}
            isLoading={processing}
            className="flex-1"
          >
            Authorize &amp; Pay {formatCurrency(intent.amount)}
          </Button>
          <Button
            variant="outline"
            disabled={processing}
            onClick={() => onConfirmPayment(true)}
          >
            Simulate Decline
          </Button>
        </div>
      </div>
    </Modal>
  );
}
