import { Router } from 'express';
import {
  createDestination,
  deleteDestination,
  getDestinationBySlug,
  getDestinationFilters,
  getDestinations,
  toggleDestinationPublish,
  updateDestination,
} from '../controllers/destination.controller';
import { authenticate, authorize, optionalAuthenticate } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { destinationSchema } from '../validators/travel.validator';

const router = Router();

router.get('/', optionalAuthenticate, getDestinations);
router.get('/filters', getDestinationFilters);
router.get('/:slug', optionalAuthenticate, getDestinationBySlug);

router.post(
  '/',
  authenticate,
  authorize('super_admin', 'admin', 'travel_manager'),
  validate(destinationSchema),
  createDestination
);
router.put(
  '/:id',
  authenticate,
  authorize('super_admin', 'admin', 'travel_manager'),
  validate(destinationSchema.partial()),
  updateDestination
);
router.patch(
  '/:id/publish',
  authenticate,
  authorize('super_admin', 'admin', 'travel_manager'),
  toggleDestinationPublish
);
router.delete('/:id', authenticate, authorize('super_admin', 'admin'), deleteDestination);

export default router;
