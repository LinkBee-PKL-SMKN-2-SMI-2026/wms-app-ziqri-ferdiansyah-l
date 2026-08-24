import type { Request, Response, NextFunction } from 'express';
import { PrismaClient } from '../generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import PG from 'pg';
import { catchAsync } from '../utils/catchAsync';
import { AppError } from '../utils/AppError';

const pool = new PG.Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

export const createProduct = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
  const { name, sku, description, stock, minimumStock, categoryId, locationId } = req.body;

  const existingSku = await prisma.products.findUnique({ where: { sku } });
  if (existingSku) {
    return next(new AppError('SKU produk sudah terdaftar', 400));
  }

  const category = await prisma.categories.findUnique({ where: { id: categoryId } });
  if (!category) {
    return next(new AppError('Kategori tidak ditemukan', 404));
  }

  const location = await prisma.locations.findUnique({ where: { id: locationId } });
  if (!location) {
    return next(new AppError('Lokasi tidak ditemukan', 404));
  }

  const product = await prisma.products.create({
    data: {
      name,
      sku,
      description,
      stock,
      minimumStock,
      categoryId,
      locationId,
    },
  });

  return res.status(201).json({
    success: true,
    message: 'Produk berhasil dibuat',
    data: product,
  });
});

export const getAllProducts = catchAsync(async (req: Request, res: Response) => {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 10;
  const search = (req.query.search as string) || '';
  const sort = (req.query.sort as 'asc' | 'desc') || 'desc';
  const categoryId = req.query.categoryId as string;
  const locationId = req.query.locationId as string;

  const skip = (page - 1) * limit;

  const whereClause: any = {};

  if (search) {
    whereClause.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { sku: { contains: search, mode: 'insensitive' } },
    ];
  }

  if (categoryId) whereClause.categoryId = categoryId;
  if (locationId) whereClause.locationId = locationId;

  const [products, total] = await Promise.all([
    prisma.products.findMany({
      where: whereClause,
      skip,
      take: limit,
      orderBy: { createdAt: sort },
      include: {
        category: { select: { id: true, name: true } },
        location: { select: { id: true, name: true, code: true } },
      },
    }),
    prisma.products.count({ where: whereClause }),
  ]);

  return res.status(200).json({
    success: true,
    message: 'Berhasil mengambil daftar produk',
    data: products,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  });
});

export const getProductById = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
  const { id } = req.params;

  const product = await prisma.products.findUnique({
    where: { id },
    include: {
      category: true,
      location: true,
    },
  });

  if (!product) {
    return next(new AppError('Produk tidak ditemukan', 404));
  }

  return res.status(200).json({
    success: true,
    message: 'Berhasil mengambil detail produk',
    data: product,
  });
});

export const updateProduct = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
  const { id } = req.params;
  const { name, sku, description, minimumStock, categoryId, locationId, isActive } = req.body;

  const product = await prisma.products.findUnique({ where: { id } });
  if (!product) {
    return next(new AppError('Produk tidak ditemukan', 404));
  }

  if (sku && sku !== product.sku) {
    const duplicateSku = await prisma.products.findUnique({ where: { sku } });
    if (duplicateSku) return next(new AppError('SKU sudah digunakan oleh produk lain', 400));
  }

  if (categoryId) {
    const category = await prisma.categories.findUnique({ where: { id: categoryId } });
    if (!category) return next(new AppError('Kategori tidak ditemukan', 404));
  }

  if (locationId) {
    const location = await prisma.locations.findUnique({ where: { id: locationId } });
    if (!location) return next(new AppError('Lokasi tidak ditemukan', 404));
  }

  const updatedProduct = await prisma.products.update({
    where: { id },
    data: { name, sku, description, minimumStock, categoryId, locationId, isActive },
  });

  return res.status(200).json({
    success: true,
    message: 'Produk berhasil diperbarui',
    data: updatedProduct,
  });
});

export const deleteProduct = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
  const { id } = req.params;

  const product = await prisma.products.findUnique({
    where: { id },
    include: { _count: { select: { stockMovements: true } } },
  });

  if (!product) {
    return next(new AppError('Produk tidak ditemukan', 404));
  }

  if (product._count.stockMovements > 0) {
    return next(new AppError('Tidak dapat menghapus produk yang memiliki riwayat stock movement', 400));
  }

  await prisma.products.delete({ where: { id } });

  return res.status(200).json({
    success: true,
    message: 'Produk berhasil dihapus',
  });
});