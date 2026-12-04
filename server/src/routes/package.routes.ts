import { Router } from 'express';
import {
  createPackage,
  deletePackage,
  getPackageBySlug,
  getPackages,
  togglePackagePublish,
  updatePackage,
} from '../controllers/package.controller';
import { authenticate, authorize, optionalAuthenticate } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { packageSchema } from '../validators/travel.validator';

const router = Router();

router.get('/', optionalAuthenticate, getPackages);
router.get('/:slug', optionalAuthenticate, getPackageBySlug);

router.post(
  '/',
  authenticate,
  authorize('super_admin', 'admin', 'travel_manager'),
  validate(packageSchema),
  createPackage
);
router.put(
  '/:id',
  authenticate,
  authorize('super_admin', 'admin', 'travel_manager'),
  validate(packageSchema.partial()),
  updatePackage
);
router.patch(
  '/:id/publish',
  authenticate,
  authorize('super_admin', 'admin', 'travel_manager'),
  togglePackagePublish
);
router.delete('/:id', authenticate, authorize('super_admin', 'admin'), deletePackage);

export default router;
