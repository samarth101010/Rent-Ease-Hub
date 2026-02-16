import express from 'express';
import {
  getAllUsers,
  getUserById,
  updateProfile,
  toggleBlockUser,
  deleteUser,
  updateUserRole
} from '../controllers/userController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', protect, authorize('admin'), getAllUsers);
router.put('/profile', protect, updateProfile);

router.route('/:id')
  .get(protect, authorize('admin'), getUserById)
  .delete(protect, authorize('admin'), deleteUser);

router.patch('/:id/block', protect, authorize('admin'), toggleBlockUser);
router.patch('/:id/role', protect, authorize('admin'), updateUserRole);

export default router;
