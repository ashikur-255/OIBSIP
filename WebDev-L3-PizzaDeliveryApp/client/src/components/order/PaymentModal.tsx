import { useState } from 'react';
import { Building2, CreditCard, Lock, ShieldCheck, Smartphone } from 'lucide-react';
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

const BANKS = ['HDFC Bank', 'ICICI Bank', 'State Bank of India', 'BRAC Bank', 'Dutch-Bangla Bank'];

export function PaymentModal({
  isOpen,
  onClose,
  intent,
  method,
  processing,
  onConfirmPayment,
}: PaymentModalProps) {
  const [upiId, setUpiId] = useState('elena@okaxis');
  const [cardNumber, setCardNumber] = useState('4242 4242 4242 4242');
  const [cardExpiry, setCardExpiry] = useState('12/28');
  const [cardCvv, setCardCvv] = useState('424');
  const [selectedBank, setSelectedBank] = useState(BANKS[0]);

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

        <div className="space-y-3 rounded-2xl border border-stone-200 p-4 dark:border-stone-800">
          <div className="flex items-center gap-2 text-sm font-bold text-stone-900 dark:text-white">
            {method === 'RAZORPAY_UPI' ? (
              <Smartphone className="h-4 w-4 text-orange-600" />
            ) : method === 'CARD' ? (
              <CreditCard className="h-4 w-4 text-orange-600" />
            ) : (
              <Building2 className="h-4 w-4 text-orange-600" />
            )}
            <span>
              {method === 'RAZORPAY_UPI'
                ? 'Razorpay UPI Instant Pay'
                : method === 'CARD'
                  ? 'Credit / Debit Card'
                  : 'Net Banking'}
            </span>
          </div>

          {method === 'RAZORPAY_UPI' && (
            <div>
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

          {method === 'CARD' && (
            <div className="space-y-2.5">
              <div>
                <label className="block text-xs font-semibold text-stone-600 dark:text-stone-400">
                  Card Number
                </label>
                <input
                  type="text"
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm dark:border-stone-700 dark:bg-stone-950"
                />
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-semibold text-stone-600 dark:text-stone-400">
                    Expiry
                  </label>
                  <input
                    type="text"
                    value={cardExpiry}
                    onChange={(e) => setCardExpiry(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm dark:border-stone-700 dark:bg-stone-950"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-600 dark:text-stone-400">
                    CVV
                  </label>
                  <input
                    type="password"
                    value={cardCvv}
                    onChange={(e) => setCardCvv(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm dark:border-stone-700 dark:bg-stone-950"
                  />
                </div>
              </div>
            </div>
          )}

          {method === 'NET_BANKING' && (
            <div>
              <label className="block text-xs font-semibold text-stone-600 dark:text-stone-400">
                Select Bank
              </label>
              <select
                value={selectedBank}
                onChange={(e) => setSelectedBank(e.target.value)}
                className="mt-1 w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm dark:border-stone-700 dark:bg-stone-950"
              >
                {BANKS.map((bank) => (
                  <option key={bank} value={bank}>
                    {bank}
                  </option>
                ))}
              </select>
            </div>
          )}

          <p className="flex items-center gap-1.5 pt-1 text-xs text-stone-500">
            <Lock className="h-3.5 w-3.5" /> Verified with HMAC-SHA256 gateway signature.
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
