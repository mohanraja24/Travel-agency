import { Router } from 'express';
import {
  createGalleryItem,
  deleteGalleryItem,
  getGallery,
  updateGalleryItem,
} from '../controllers/gallery.controller';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

router.get('/', getGallery);
router.post(
  '/',
  authenticate,
  authorize('super_admin', 'admin', 'travel_manager'),
  createGalleryItem
);
router.put(
  '/:id',
  authenticate,
  authorize('super_admin', 'admin', 'travel_manager'),
  updateGalleryItem
);
router.delete('/:id', authenticate, authorize('super_admin', 'admin'), deleteGalleryItem);

export default router;
