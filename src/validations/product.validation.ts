import { z } from 'zod';

export const CreateProductSchema = z.object({
  body: z.object({
    name: z.string().min(1, 'Nama produk wajib diisi'),
    sku: z.string().min(1, 'SKU wajib diisi'),
    description: z.string().optional(),
    stock: z.number().int().min(0).optional(),
    minimumStock: z.number().int().min(0).optional(),
    categoryId: z.string().uuid('CategoryID tidak valid'),
    locationId: z.string().uuid('LocationID tidak valid'),
  }),
});

export const GetAllProductSchema = z.object({
  query: z.object({
    page: z.string().optional(),
    limit: z.string().optional(),
    search: z.string().optional(),
    sort: z.enum(['asc', 'desc']).optional(),
    categoryId: z.string().uuid().optional(),
    locationId: z.string().uuid().optional(),
  }),
});

export const GetProductByIdSchema = z.object({
  params: z.object({
    id: z.string().uuid('ID produk tidak valid'),
  }),
});

export const UpdateProductSchema = z.object({
  params: z.object({
    id: z.string().uuid('ID produk tidak valid'),
  }),
  body: z.object({
    name: z.string().min(1).optional(),
    sku: z.string().min(1).optional(),
    description: z.string().optional(),
    minimumStock: z.number().int().min(0).optional(),
    categoryId: z.string().uuid().optional(),
    locationId: z.string().uuid().optional(),
    isActive: z.boolean().optional(),
  }),
});

export const DeleteProductSchema = z.object({
  params: z.object({
    id: z.string().uuid('ID produk tidak valid'),
  }),
});