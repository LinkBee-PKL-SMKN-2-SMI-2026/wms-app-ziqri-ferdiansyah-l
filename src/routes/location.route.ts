import { Router } from 'express';
import { validate } from '../middlewares/validate.middleware';
import { authenticate } from '../middlewares/authenticate.middleware';
import { authorize } from '../middlewares/authorize.middleware';
import {
  CreateLocationSchema,
  GetAllLocationSchema,
  GetLocationByIdSchema,
  UpdateLocationSchema,
  DeleteLocationSchema,
} from '../validations/location.validation';
import {
  createLocation,
  getAllLocations,
  getLocationById,
  updateLocation,
  deleteLocation,
} from '../controllers/location.controller';

const router = Router();

router.use(authenticate);

router
  .route('/')
  .get(validate(GetAllLocationSchema), getAllLocations)
  .post(authorize('ADMIN'), validate(CreateLocationSchema), createLocation);

router
  .route('/:id')
  .get(validate(GetLocationByIdSchema), getLocationById)
  .put(authorize('ADMIN'), validate(UpdateLocationSchema), updateLocation)
  .delete(authorize('ADMIN'), validate(DeleteLocationSchema), deleteLocation);

router.all('*', (req, res) => {
  res.status(405).json({
    success: false,
    message: `Method ${req.method} tidak diizinkan di ${req.originalUrl}`,
  });
});

export default router;