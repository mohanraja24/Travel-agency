import { Router } from 'express';
import {
  getAllPayments,
  getMyPayments,
  getPaymentStatusConfig,
  handlePaymentWebhook,
  initiatePayment,
  recordManualPaymentOrRefund,
  verifyPayment,
} from '../controllers/payment.controller';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

router.get('/config', getPaymentStatusConfig);
router.post('/webhook', handlePaymentWebhook);

router.get('/my-payments', authenticate, getMyPayments);
router.post('/initiate', authenticate, initiatePayment);
router.post('/verify', authenticate, verifyPayment);

router.get(
  '/',
  authenticate,
  authorize('super_admin', 'admin', 'travel_manager'),
  getAllPayments
);
router.post(
  '/manual',
  authenticate,
  authorize('super_admin', 'admin'),
  recordManualPaymentOrRefund
);

export default router;
