import type { Request, Response } from 'express';
import { inventoryService } from '../services';
import { asyncHandler, sendSuccess } from '../utils';

export const inventoryController = {
  getAll: asyncHandler(async (_req: Request, res: Response) => {
    const result = await inventoryService.getAll();
    sendSuccess(res, result, 'Inventory fetched');
  }),

  updateItem: asyncHandler(async (req: Request, res: Response) => {
    const result = await inventoryService.updateItem(req.params.id, req.body);
    sendSuccess(res, result, 'Inventory item updated');
  }),

  createItem: asyncHandler(async (req: Request, res: Response) => {
    const result = await inventoryService.createItem(req.body);
    sendSuccess(res, result, 'Inventory item created', 201);
  }),
};
