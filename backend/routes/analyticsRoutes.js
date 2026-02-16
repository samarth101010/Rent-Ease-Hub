import express from 'express';
import {
  getOwnerAnalytics,
  getAdminAnalytics,
  getListingAnalytics
} from '../controllers/analyticsController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.get('/owner', authorize('owner', 'admin'), getOwnerAnalytics);
router.get('/admin', authorize('admin'), getAdminAnalytics);
router.get('/listing/:id', getListingAnalytics);

export default router;
