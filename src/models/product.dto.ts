import { z } from 'zod';
import {
  CreateProductSchema,
  GetAllProductSchema,
  GetProductByIdSchema,
  UpdateProductSchema,
  DeleteProductSchema,
} from '../validations/product.validation';

export type CreateProductRequest = z.infer<typeof CreateProductSchema>;
export type GetAllProductRequest = z.infer<typeof GetAllProductSchema>;
export type GetProductByIdRequest = z.infer<typeof GetProductByIdSchema>;
export type UpdateProductRequest = z.infer<typeof UpdateProductSchema>;
export type DeleteProductRequest = z.infer<typeof DeleteProductSchema>;