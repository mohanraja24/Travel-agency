import { Router } from 'express';
import {
  createReview,
  deleteReview,
  getAllReviewsAdmin,
  getPackageReviews,
  moderateReview,
} from '../controllers/review.controller';
import { authenticate, authorize } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { reviewSchema } from '../validators/travel.validator';

const router = Router();

router.get('/package/:packageId', getPackageReviews);
router.post('/', authenticate, validate(reviewSchema), createReview);

router.get(
  '/admin/all',
  authenticate,
  authorize('super_admin', 'admin', 'travel_manager'),
  getAllReviewsAdmin
);
router.patch(
  '/:id/moderate',
  authenticate,
  authorize('super_admin', 'admin', 'travel_manager'),
  moderateReview
);
router.delete('/:id', authenticate, authorize('super_admin', 'admin'), deleteReview);

export default router;
