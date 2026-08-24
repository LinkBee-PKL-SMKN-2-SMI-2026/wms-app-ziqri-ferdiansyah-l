import { Router } from 'express';
import { validate } from '../middlewares/validate.middleware';
import { RegisterSchema, LoginSchema } from '../validations/auth.validations';
import { register, login } from '../controllers/auth.controller';
import { getMe } from '../controllers/auth.controller';
import { authenticate } from '../middlewares/authenticate.middleware';

const router = Router();

router.post('/register', validate(RegisterSchema), register);
router.post('/login', validate(LoginSchema), login);
router.get('/me', authenticate, getMe);

export default router;
