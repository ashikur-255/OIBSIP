import type { NextFunction, Response } from 'express';
import { AppError } from '../utils/appError';
import { verifyJwt } from '../utils/jwt';
import type { AuthenticatedRequest, UserRole } from '../types';

export function authenticate(req: AuthenticatedRequest, _res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return next(new AppError('Authentication token is missing.', 401));
  }

  const token = header.slice('Bearer '.length).trim();
  try {
    req.actor = verifyJwt(token);
    next();
  } catch {
    next(new AppError('Authentication token is invalid or expired.', 401));
  }
}

export function requireRole(...roles: UserRole[]) {
  return (req: AuthenticatedRequest, _res: Response, next: NextFunction) => {
    if (!req.actor) {
      return next(new AppError('Authentication required.', 401));
    }
    if (!roles.includes(req.actor.role)) {
      return next(new AppError('You do not have permission to perform this action.', 403));
    }
    next();
  };
}
