import type { Response } from 'express';
import { paymentService } from '../services';
import { asyncHandler, sendSuccess } from '../utils';
import type { AuthenticatedRequest } from '../types';

export const paymentController = {
  createOrder: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const intent = await paymentService.createOrder(req.actor!.sub, req.body);
    sendSuccess(res, intent, 'Payment intent created', 201);
  }),

  verify: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const payment = await paymentService.verifyPayment(req.actor!.sub, req.body);
    sendSuccess(res, payment, 'Payment verified');
  }),

  getMyPayments: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const payments = await paymentService.getMyPayments(req.actor!.sub);
    sendSuccess(res, payments, 'Payment history fetched');
  }),
};
