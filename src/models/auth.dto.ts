import { z } from 'zod';

import { RegisterSchema, LoginSchema } from '../validations/auth.validations';

export type RegisterRequest = z.infer<typeof RegisterSchema>;

export type LoginRequest = z.infer<typeof LoginSchema>;
