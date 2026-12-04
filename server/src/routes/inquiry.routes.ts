import { Router } from 'express';
import {
  deleteInquiry,
  getInquiries,
  submitContactInquiry,
  submitCustomTrip,
  subscribeNewsletter,
  updateInquiry,
} from '../controllers/inquiry.controller';
import { authenticate, authorize } from '../middleware/auth';
import { publicFormLimiter } from '../middleware/rateLimit';
import { validate } from '../middleware/validate';
import {
  contactInquirySchema,
  customTripSchema,
  newsletterSchema,
} from '../validators/travel.validator';

const router = Router();

router.post('/contact', publicFormLimiter, validate(contactInquirySchema), submitContactInquiry);
router.post('/custom-trip', publicFormLimiter, validate(customTripSchema), submitCustomTrip);
router.post('/newsletter', publicFormLimiter, validate(newsletterSchema), subscribeNewsletter);

router.get(
  '/',
  authenticate,
  authorize('super_admin', 'admin', 'travel_manager'),
  getInquiries
);
router.patch(
  '/:id',
  authenticate,
  authorize('super_admin', 'admin', 'travel_manager'),
  updateInquiry
);
router.delete('/:id', authenticate, authorize('super_admin', 'admin'), deleteInquiry);

export default router;
