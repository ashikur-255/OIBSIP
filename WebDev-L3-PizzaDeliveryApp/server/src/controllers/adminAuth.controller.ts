import type { Request, Response } from 'express';
import { authService } from '../services';
import { asyncHandler, sendSuccess } from '../utils';
import type { AuthenticatedRequest } from '../types';

export const adminAuthController = {
  login: asyncHandler(async (req: Request, res: Response) => {
    const result = await authService.loginAdmin(req.body);
    sendSuccess(res, result, 'Admin signed in successfully');
  }),

  getProfile: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const admin = await authService.getAdminProfile(req.actor!.sub);
    sendSuccess(res, admin, 'Admin profile fetched');
  }),

  googleLogin: asyncHandler(async (req: Request, res: Response) => {
    const result = await authService.googleLoginAdmin(req.body);
    sendSuccess(res, result, 'Admin signed in with Google');
  }),
};
