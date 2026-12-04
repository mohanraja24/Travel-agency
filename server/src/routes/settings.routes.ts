import { Router } from 'express';
import { getWebsiteSettings, updateWebsiteSettings } from '../controllers/settings.controller';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

router.get('/', getWebsiteSettings);
router.put('/', authenticate, authorize('super_admin', 'admin'), updateWebsiteSettings);

export default router;
