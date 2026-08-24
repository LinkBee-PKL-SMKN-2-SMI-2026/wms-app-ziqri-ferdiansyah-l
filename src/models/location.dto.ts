import { z } from 'zod';
import {
  CreateLocationSchema,
  GetAllLocationSchema,
  GetLocationByIdSchema,
  UpdateLocationSchema,
  DeleteLocationSchema,
} from '../validations/location.validation';

export type CreateLocationRequest = z.infer<typeof CreateLocationSchema>;
export type GetAllLocationRequest = z.infer<typeof GetAllLocationSchema>;
export type GetLocationByIdRequest = z.infer<typeof GetLocationByIdSchema>;
export type UpdateLocationRequest = z.infer<typeof UpdateLocationSchema>;
export type DeleteLocationRequest = z.infer<typeof DeleteLocationSchema>;