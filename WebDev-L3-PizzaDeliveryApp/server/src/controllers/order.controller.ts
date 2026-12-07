import type { Response } from 'express';
import { orderService } from '../services';
import { asyncHandler, sendSuccess } from '../utils';
import type { AuthenticatedRequest, OrderStatus } from '../types';

export const orderController = {
  create: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const result = await orderService.createOrder(req.actor!, req.body);
    sendSuccess(res, result, 'Order placed successfully', 201);
  }),

  getMyOrders: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const orders = await orderService.getMyOrders(req.actor!.sub);
    sendSuccess(res, orders, 'User orders fetched');
  }),

  getById: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const order = await orderService.getOrderById(req.params.id, req.actor!);
    sendSuccess(res, order, 'Order fetched');
  }),

  getAll: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const status = req.query.status as OrderStatus | undefined;
    const orders = await orderService.getAllOrders(status);
    sendSuccess(res, orders, 'All orders fetched');
  }),

  updateStatus: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const updated = await orderService.updateOrderStatus(
      req.params.id,
      req.body.status,
      req.body.note
    );
    sendSuccess(res, updated, 'Order status updated');
  }),

  cancel: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const cancelled = await orderService.cancelOrder(
      req.params.id,
      req.actor!,
      req.body?.reason
    );
    sendSuccess(res, cancelled, 'Order cancelled successfully');
  }),
};
