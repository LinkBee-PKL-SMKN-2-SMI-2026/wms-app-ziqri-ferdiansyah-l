import type { Request, Response, NextFunction } from 'express';
import { PrismaClient } from '../generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import PG from 'pg';
import { catchAsync } from '../utils/catchAsync';
import { AppError } from '../utils/AppError';

const pool = new PG.Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

export const createLocation = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
  const { name, code } = req.body;

  const existingCode = await prisma.locations.findUnique({ where: { code } });
  if (existingCode) {
    return next(new AppError('Kode lokasi sudah digunakan', 400));
  }

  const existingName = await prisma.locations.findUnique({ where: { name } });
  if (existingName) {
    return next(new AppError('Nama lokasi sudah ada', 400));
  }

  const location = await prisma.locations.create({
    data: { name, code },
  });

  return res.status(201).json({
    success: true,
    message: 'Lokasi berhasil dibuat',
    data: location,
  });
});

export const getAllLocations = catchAsync(async (req: Request, res: Response) => {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 10;
  const search = (req.query.search as string) || '';
  const sort = (req.query.sort as 'asc' | 'desc') || 'desc';

  const skip = (page - 1) * limit;

  const whereClause = search
    ? {
        OR: [
          { name: { contains: search, mode: 'insensitive' as const } },
          { code: { contains: search, mode: 'insensitive' as const } },
        ],
      }
    : {};

  const [locations, total] = await Promise.all([
    prisma.locations.findMany({
      where: whereClause,
      skip,
      take: limit,
      orderBy: { createdAt: sort },
    }),
    prisma.locations.count({ where: whereClause }),
  ]);

  return res.status(200).json({
    success: true,
    message: 'Berhasil mengambil daftar lokasi',
    data: locations,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  });
});

export const getLocationById = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
  const { id } = req.params;

  const location = await prisma.locations.findUnique({
    where: { id },
    include: { _count: { select: { products: true } } },
  });

  if (!location) {
    return next(new AppError('Lokasi tidak ditemukan', 404));
  }

  return res.status(200).json({
    success: true,
    message: 'Berhasil mengambil detail lokasi',
    data: location,
  });
});

export const updateLocation = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
  const { id } = req.params;
  const { name, code, isActive } = req.body;

  const location = await prisma.locations.findUnique({ where: { id } });
  if (!location) {
    return next(new AppError('Lokasi tidak ditemukan', 404));
  }

  if (code && code !== location.code) {
    const duplicateCode = await prisma.locations.findUnique({ where: { code } });
    if (duplicateCode) return next(new AppError('Kode lokasi sudah digunakan', 400));
  }

  if (name && name !== location.name) {
    const duplicateName = await prisma.locations.findUnique({ where: { name } });
    if (duplicateName) return next(new AppError('Nama lokasi sudah digunakan', 400));
  }

  const updatedLocation = await prisma.locations.update({
    where: { id },
    data: { name, code, isActive },
  });

  return res.status(200).json({
    success: true,
    message: 'Lokasi berhasil diperbarui',
    data: updatedLocation,
  });
});

export const deleteLocation = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
  const { id } = req.params;

  const location = await prisma.locations.findUnique({
    where: { id },
    include: { _count: { select: { products: true } } },
  });

  if (!location) {
    return next(new AppError('Lokasi tidak ditemukan', 404));
  }

  if (location._count.products > 0) {
    return next(new AppError('Tidak dapat menghapus lokasi yang masih memiliki produk', 400));
  }

  await prisma.locations.delete({ where: { id } });

  return res.status(200).json({
    success: true,
    message: 'Lokasi berhasil dihapus',
  });
});