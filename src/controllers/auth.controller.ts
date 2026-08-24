import type { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcrypt';
import { catchAsync } from '../utils/catchAsync';
import { AppError } from '../utils/AppError';
import { logger } from '../utils/logger';
import { generateAccessToken, generateRefreshToken } from '../utils/jwt';
import { RegisterSchema, LoginSchema } from '../validations/auth.validations';
import { PrismaClient } from '../generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import PG from 'pg';
import type { TokenPayload } from '../models/auth.model';
import type { AuthRequest } from '../models/auth.model';

// =========================
// Prisma Configuration
// =========================

const pool = new PG.Pool({
  connectionString: process.env.DATABASE_URL,
});

const adapter = new PrismaPg(pool);

const prisma = new PrismaClient({
  adapter,
});

// =========================
// REGISTER
// =========================

export const register = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
  // Validasi request
  const validation = RegisterSchema.safeParse(req.body);

  if (!validation.success) {
    return next(new AppError('Data register tidak valid', 400));
  }

  const { email, password, name } = validation.data;

  // Cek apakah email sudah terdaftar
  const existingUser = await prisma.users.findUnique({
    where: {
      email,
    },
  });

  if (existingUser) {
    return next(new AppError('Email sudah terdaftar', 409));
  }

  // Hash password
  const hashedPassword = await bcrypt.hash(password, 10);

  // Buat user baru
  const user = await prisma.users.create({
    data: {
      email,
      name,
      password: hashedPassword,
    },
  });

  // Payload token
  const payload: TokenPayload = {
    userId: user.id,
    email: user.email,
  };

  // Generate token
  const accessToken = generateAccessToken(payload);
  const refreshToken = generateRefreshToken(payload);

  // Logger
  logger.info(`User berhasil register: ${user.email}`);

  return res.status(201).json({
    success: true,
    message: 'Register berhasil',
    data: {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
      accessToken,
      refreshToken,
    },
  });
});

// =========================
// LOGIN
// =========================

export const login = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
  // Validasi request
  const validation = LoginSchema.safeParse(req.body);

  if (!validation.success) {
    return next(new AppError('Email atau password tidak valid', 400));
  }

  const { email, password } = validation.data;

  // Cari user berdasarkan email
  const user = await prisma.users.findUnique({
    where: {
      email,
    },
  });

  if (!user) {
    logger.warn(`Login gagal: email tidak ditemukan - ${email}`);

    return next(new AppError('Email atau password salah', 401));
  }

  // Bandingkan password
  const passwordMatch = await bcrypt.compare(password, user.password);

  if (!passwordMatch) {
    logger.warn(`Login gagal: password salah - ${email}`);

    return next(new AppError('Email atau password salah', 401));
  }

  // Payload token
  const payload: TokenPayload = {
    userId: user.id,
    email: user.email,
  };

  // Generate token
  const accessToken = generateAccessToken(payload);
  const refreshToken = generateRefreshToken(payload);

  // Logger
  logger.info(`User berhasil login: ${user.email}`);

  return res.status(200).json({
    success: true,
    message: 'Login berhasil',
    data: {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
      accessToken,
      refreshToken,
    },
  });
});

export const getMe = catchAsync(async (req: AuthRequest, res: Response) => {
  const { userId } = req.user as TokenPayload;

  const user = await prisma.users.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      isActive: true,
      createdAt: true,
    },
  });

  if (!user) {
    throw new AppError('User tidak ditemukan', 404);
  }

  res.json({
    success: true,
    message: 'Data user berhasil diambil',
    data: user,
  });
});
