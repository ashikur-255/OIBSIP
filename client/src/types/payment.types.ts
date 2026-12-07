export type PaymentMethod = 'RAZORPAY_UPI' | 'CARD' | 'NET_BANKING' | 'CASH_ON_DELIVERY';

export type PaymentStatus = 'CREATED' | 'AUTHORIZED' | 'CAPTURED' | 'FAILED' | 'REFUNDED';

export interface PaymentIntent {
  id: string;
  gatewayOrderId: string;
  amount: number;
  currency: string;
  method: PaymentMethod;
  status: PaymentStatus;
  createdAt: string;
}

export interface CreatePaymentPayload {
  amount: number;
  currency?: string;
  method: PaymentMethod;
}

export interface VerifyPaymentPayload {
  paymentId: string;
  gatewayOrderId: string;
  gatewayPaymentId: string;
  gatewaySignature: string;
  simulateFailure?: boolean;
}

export interface PaymentRecord {
  id: string;
  orderId?: string;
  userId: string;
  amount: number;
  currency: string;
  method: PaymentMethod;
  status: PaymentStatus;
  gatewayOrderId: string;
  gatewayPaymentId?: string;
  createdAt: string;
}
