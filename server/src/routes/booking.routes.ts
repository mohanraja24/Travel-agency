import { Router } from 'express';
import {
  createBooking,
  downloadBookingConfirmation,
  exportBookingsCsv,
  getAllBookings,
  getBookingById,
  getMyBookings,
  requestBookingCancellation,
  updateBookingStatus,
} from '../controllers/booking.controller';
import { authenticate, authorize, optionalAuthenticate } from '../middleware/auth';
import { publicFormLimiter } from '../middleware/rateLimit';
import { validate } from '../middleware/validate';
import { createBookingSchema } from '../validators/travel.validator';

const router = Router();

router.post('/', optionalAuthenticate, publicFormLimiter, validate(createBookingSchema), createBooking);
router.get('/my-bookings', authenticate, getMyBookings);

router.get(
  '/export/csv',
  authenticate,
  authorize('super_admin', 'admin', 'travel_manager'),
  exportBookingsCsv
);
router.get(
  '/',
  authenticate,
  authorize('super_admin', 'admin', 'travel_manager'),
  getAllBookings
);

router.get('/:id', authenticate, getBookingById);
router.get('/:id/confirmation-pdf', authenticate, downloadBookingConfirmation);
router.post('/:id/cancel', authenticate, requestBookingCancellation);
router.patch(
  '/:id/status',
  authenticate,
  authorize('super_admin', 'admin', 'travel_manager'),
  updateBookingStatus
);

export default router;
