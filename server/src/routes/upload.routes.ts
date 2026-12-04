import { Router } from 'express';
import { uploadSingleOrMultiple } from '../controllers/upload.controller';
import { authenticate, authorize } from '../middleware/auth';
import { uploadImage } from '../middleware/upload';

const router = Router();

router.post(
  '/single',
  authenticate,
  authorize('super_admin', 'admin', 'travel_manager'),
  uploadImage.single('image'),
  uploadSingleOrMultiple
);

router.post(
  '/multiple',
  authenticate,
  authorize('super_admin', 'admin', 'travel_manager'),
  uploadImage.array('images', 8),
  uploadSingleOrMultiple
);

export default router;
