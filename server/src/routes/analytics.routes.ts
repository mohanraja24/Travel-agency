import { Router } from 'express';
import { getDashboardAnalytics } from '../controllers/analytics.controller';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

router.get(
  '/dashboard',
  authenticate,
  authorize('super_admin', 'admin', 'travel_manager'),
  getDashboardAnalytics
);

export default router;
