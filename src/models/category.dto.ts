import { z } from 'zod';
import {
  CreateCategorySchema,
  GetAllCategorySchema,
  GetCategoryByIdSchema,
  UpdateCategorySchema,
  DeleteCategorySchema,
} from '../validations/category.validation';

export type CreateCategoryRequest = z.infer<typeof CreateCategorySchema>;
export type GetAllCategoryRequest = z.infer<typeof GetAllCategorySchema>;
export type GetCategoryByIdRequest = z.infer<typeof GetCategoryByIdSchema>;
export type UpdateCategoryRequest = z.infer<typeof UpdateCategorySchema>;
export type DeleteCategoryRequest = z.infer<typeof DeleteCategorySchema>;