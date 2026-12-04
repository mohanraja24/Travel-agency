import { Router } from 'express';
import { getUserById, getUsers, updateUserByAdmin } from '../controllers/user.controller';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

router.use(authenticate, authorize('super_admin', 'admin', 'travel_manager'));
router.get('/', getUsers);
router.get('/:id', getUserById);
router.patch('/:id', authorize('super_admin', 'admin'), updateUserByAdmin);

export default router;
