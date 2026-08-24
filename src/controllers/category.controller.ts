import type { Request, Response, NextFunction } from 'express';
import { PrismaClient } from '../generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import PG from 'pg';
import { catchAsync } from '../utils/catchAsync';
import { AppError } from '../utils/AppError';

const pool = new PG.Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

// 1. Create Category
export const createCategory = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
  const { name, description } = req.body;

  const existingCategory = await prisma.categories.findUnique({
    where: { name },
  });

  if (existingCategory) {
    return next(new AppError('Nama kategori sudah ada', 400));
  }

  const category = await prisma.categories.create({
    data: { name, description },
  });

  return res.status(201).json({
    success: true,
    message: 'Kategori berhasil dibuat',
    data: category,
  });
});

// 2. Get All Categories
export const getAllCategories = catchAsync(async (req: Request, res: Response) => {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 10;
  const search = (req.query.search as string) || '';
  const sort = (req.query.sort as 'asc' | 'desc') || 'desc';

  const skip = (page - 1) * limit;

  const whereClause = search
    ? { name: { contains: search, mode: 'insensitive' as const } }
    : {};

  const [categories, total] = await Promise.all([
    prisma.categories.findMany({
      where: whereClause,
      skip,
      take: limit,
      orderBy: { createdAt: sort },
    }),
    prisma.categories.count({ where: whereClause }),
  ]);

  return res.status(200).json({
    success: true,
    message: 'Berhasil mengambil daftar kategori',
    data: categories,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  });
});

// 3. Get Category By ID
export const getCategoryById = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
  const { id } = req.params;

  const category = await prisma.categories.findUnique({
    where: { id },
    include: {
      _count: { select: { products: true } },
    },
  });

  if (!category) {
    return next(new AppError('Kategori tidak ditemukan', 404));
  }

  return res.status(200).json({
    success: true,
    message: 'Berhasil mengambil detail kategori',
    data: category,
  });
});

// 4. Update Category
export const updateCategory = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
  const { id } = req.params;
  const { name, description, isActive } = req.body;

  const category = await prisma.categories.findUnique({ where: { id } });
  if (!category) {
    return next(new AppError('Kategori tidak ditemukan', 404));
  }

  if (name && name !== category.name) {
    const duplicate = await prisma.categories.findUnique({ where: { name } });
    if (duplicate) {
      return next(new AppError('Nama kategori sudah digunakan', 400));
    }
  }

  const updatedCategory = await prisma.categories.update({
    where: { id },
    data: { name, description, isActive },
  });

  return res.status(200).json({
    success: true,
    message: 'Kategori berhasil diperbarui',
    data: updatedCategory,
  });
});

// 5. Delete Category
export const deleteCategory = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
  const { id } = req.params;

  const category = await prisma.categories.findUnique({
    where: { id },
    include: { _count: { select: { products: true } } },
  });

  if (!category) {
    return next(new AppError('Kategori tidak ditemukan', 404));
  }

  if (category._count.products > 0) {
    return next(new AppError('Tidak dapat menghapus kategori yang masih memiliki produk', 400));
  }

  await prisma.categories.delete({ where: { id } });

  return res.status(200).json({
    success: true,
    message: 'Kategori berhasil dihapus',
  });
});