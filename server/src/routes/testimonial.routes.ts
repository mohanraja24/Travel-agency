import { Router } from 'express';
import {
  createTestimonial,
  deleteTestimonial,
  getTestimonials,
  updateTestimonial,
} from '../controllers/testimonial.controller';
import { authenticate, authorize, optionalAuthenticate } from '../middleware/auth';

const router = Router();

router.get('/', optionalAuthenticate, getTestimonials);
router.post(
  '/',
  authenticate,
  authorize('super_admin', 'admin', 'travel_manager'),
  createTestimonial
);
router.put(
  '/:id',
  authenticate,
  authorize('super_admin', 'admin', 'travel_manager'),
  updateTestimonial
);
router.delete('/:id', authenticate, authorize('super_admin', 'admin'), deleteTestimonial);

export default router;
