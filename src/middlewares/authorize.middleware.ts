import type { Response, NextFunction } from 'express';
import { AppError } from '../utils/AppError';
import type { AuthRequest } from '../models/auth.model';
import { prisma } from '../utils/prisma';

export const authorize = (...roles: string[]) => {
  return async (req: AuthRequest, _res: Response, next: NextFunction): Promise<void> => {
    if (!req.user) {
      return next(new AppError('Unauthorized', 401));
    }

    try {
      const user = await prisma.users.findUnique({
        where: {
          id: req.user.userId,
        },
        select: {
          role: true,
        },
      });

      if (!user) {
        return next(new AppError('User tidak ditemukan', 404));
      }

      if (!roles.includes(user.role)) {
        return next(new AppError('Forbidden', 403));
      }

      next();
    } catch {
      return next(new AppError('Internal server error', 500));
    }
  };
};
