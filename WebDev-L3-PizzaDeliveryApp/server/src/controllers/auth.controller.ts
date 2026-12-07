import type { Request, Response } from 'express';
import { authService } from '../services';
import { asyncHandler, sendSuccess } from '../utils';
import type { AuthenticatedRequest } from '../types';

export const authController = {
  register: asyncHandler(async (req: Request, res: Response) => {
    const result = await authService.registerUser(req.body);
    sendSuccess(res, result, 'Registration successful', 201);
  }),

  login: asyncHandler(async (req: Request, res: Response) => {
    const result = await authService.loginUser(req.body);
    sendSuccess(res, result, 'Signed in successfully');
  }),

  verifyEmail: asyncHandler(async (req: Request, res: Response) => {
    const result = await authService.verifyEmail(req.params.token);
    sendSuccess(res, result, 'Email verified');
  }),

  forgotPassword: asyncHandler(async (req: Request, res: Response) => {
    const result = await authService.forgotPassword(req.body.email);
    sendSuccess(res, result, result.message);
  }),

  resetPassword: asyncHandler(async (req: Request, res: Response) => {
    const result = await authService.resetPassword(req.body.token, req.body.password);
    sendSuccess(res, result, result.message);
  }),

  getProfile: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const user = await authService.getUserProfile(req.actor!.sub);
    sendSuccess(res, user, 'Profile fetched');
  }),

  updateProfile: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const user = await authService.updateUserProfile(req.actor!.sub, req.body);
    sendSuccess(res, user, 'Profile updated');
  }),

  googleLogin: asyncHandler(async (req: Request, res: Response) => {
    const result = await authService.googleLoginUser(req.body);
    sendSuccess(res, result, 'Signed in with Google');
  }),
};
