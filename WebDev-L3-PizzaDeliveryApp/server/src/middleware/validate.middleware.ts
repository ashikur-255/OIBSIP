import type { NextFunction, Request, Response } from 'express';
import type { ZodSchema } from 'zod';
import { AppError } from '../utils/appError';

export function validateBody<T>(schema: ZodSchema<T>) {
  return (req: Request, _res: Response, next: NextFunction) => {
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      const flattened = parsed.error.flatten().fieldErrors as Record<string, string[] | undefined>;
      const errors: Record<string, string[]> = {};
      for (const [k, v] of Object.entries(flattened)) {
        if (v && v.length > 0) errors[k] = v;
      }
      const firstMessage =
        parsed.error.issues[0]?.message ?? 'Request validation failed.';
      return next(new AppError(firstMessage, 400, errors));
    }
    req.body = parsed.data;
    next();
  };
}
