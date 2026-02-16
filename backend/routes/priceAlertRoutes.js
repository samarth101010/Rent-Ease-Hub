import express from 'express';
import {
  createPriceAlert,
  getPriceAlerts,
  deletePriceAlert,
  checkPriceDrops
} from '../controllers/priceAlertController.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/', protect, createPriceAlert);
router.get('/', protect, getPriceAlerts);
router.delete('/:id', protect, deletePriceAlert);
router.post('/check', protect, admin, checkPriceDrops);

export default router;
