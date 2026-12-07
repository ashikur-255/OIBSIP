import crypto from 'node:crypto';
import { Payment } from '../models/Payment';
import { env } from '../config/env';
import { AppError } from '../utils/appError';
import type { PaymentMethod } from '../types';

export const paymentService = {
  async createOrder(
    userId: string,
    payload: { amount: number; currency?: string; method: PaymentMethod }
  ) {
    const gatewayOrderId = `gw_ord_${crypto.randomBytes(6).toString('hex')}`;
    const payment = await Payment.create({
      userId,
      amount: payload.amount,
      currency: payload.currency ?? 'USD',
      method: payload.method,
      status: payload.method === 'CASH_ON_DELIVERY' ? 'AUTHORIZED' : 'CREATED',
      gatewayOrderId,
    });

    return payment.toJSON();
  },

  async verifyPayment(
    userId: string,
    payload: {
      paymentId: string;
      gatewayOrderId: string;
      gatewayPaymentId: string;
      gatewaySignature: string;
      simulateFailure?: boolean;
    }
  ) {
    const payment = await Payment.findOne({ _id: payload.paymentId, userId });
    if (!payment) {
      throw new AppError('Payment intent not found', 404);
    }

    if (payload.simulateFailure) {
      payment.status = 'FAILED';
      await payment.save();
      throw new AppError('Payment declined by gateway. Please retry or switch method.', 402);
    }

    if (env.RAZORPAY_KEY_SECRET) {
      const expectedSig = crypto
        .createHmac('sha256', env.RAZORPAY_KEY_SECRET)
        .update(`${payload.gatewayOrderId}|${payload.gatewayPaymentId}`)
        .digest('hex');

      if (expectedSig !== payload.gatewaySignature) {
        payment.status = 'FAILED';
        await payment.save();
        throw new AppError('Invalid payment signature', 400);
      }
    }

    payment.status = 'CAPTURED';
    payment.gatewayPaymentId = payload.gatewayPaymentId;
    payment.gatewaySignature = payload.gatewaySignature;
    await payment.save();

    return payment.toJSON();
  },

  async getMyPayments(userId: string) {
    const payments = await Payment.find({ userId }).sort({ createdAt: -1 });
    return payments.map((p) => p.toJSON());
  },
};
