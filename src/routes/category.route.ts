import { Router } from 'express';
import { validate } from '../middlewares/validate.middleware';
import { authenticate } from '../middlewares/authenticate.middleware';
import { authorize } from '../middlewares/authorize.middleware';
import {
  CreateCategorySchema,
  GetAllCategorySchema,
  GetCategoryByIdSchema,
  UpdateCategorySchema,
  DeleteCategorySchema,
} from '../validations/category.validation';
import {
  createCategory,
  getAllCategories,
  getCategoryById,
  updateCategory,
  deleteCategory,
} from '../controllers/category.controller';

const router = Router();

router.use(authenticate);

router
  .route('/')
  .get(validate(GetAllCategorySchema), getAllCategories)
  .post(authorize('ADMIN'), validate(CreateCategorySchema), createCategory);

router
  .route('/:id')
  .get(validate(GetCategoryByIdSchema), getCategoryById)
  .put(authorize('ADMIN'), validate(UpdateCategorySchema), updateCategory)
  .delete(authorize('ADMIN'), validate(DeleteCategorySchema), deleteCategory);

router.all('*', (req, res, next) => {
  res.status(405).json({
    success: false,
    message: `Method ${req.method} tidak diizinkan di ${req.originalUrl}`,
  });
});

export default router;