import type { Response, NextFunction } from 'express';
import { AppError } from '../utils/AppError';
import { verifyAccessToken } from '../utils/jwt';
import type { AuthRequest } from '../models/auth.model';

export const authenticate = (req: AuthRequest, res: Response, next: NextFunction): void => {
  const authorization = req.headers.authorization;

  // Tidak ada Authorization header
  if (!authorization) {
    return next(new AppError('Token tidak ditemukan', 401));
  }

  // Pisahkan "Bearer <token>"
  const [scheme, token] = authorization.split(' ');

  // Pastikan format Bearer token
  if (scheme !== 'Bearer' || !token) {
    return next(new AppError('Format token tidak valid', 401));
  }

  try {
    // Verifikasi token
    const payload = verifyAccessToken(token);

    // Simpan payload ke req.user
    req.user = payload;

    next();
  } catch {
    return next(new AppError('Token tidak valid atau sudah expired', 401));
  }
};
