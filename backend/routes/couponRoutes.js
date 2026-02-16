import express from 'express';
import {
  createCoupon,
  getAllCoupons,
  getActiveCoupons,
  validateCoupon,
  updateCoupon,
  deleteCoupon,
  getCouponStats
} from '../controllers/couponController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/active', getActiveCoupons);

router.use(protect);

router.post('/validate', validateCoupon);

// Admin only routes
router.post('/', authorize('admin'), createCoupon);
router.get('/', authorize('admin'), getAllCoupons);
router.put('/:id', authorize('admin'), updateCoupon);
router.delete('/:id', authorize('admin'), deleteCoupon);
router.get('/:id/stats', authorize('admin'), getCouponStats);

export default router;
