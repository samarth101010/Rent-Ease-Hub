import express from 'express';
import {
  createOrder,
  verifyPayment,
  getPaymentById,
  getAllPayments
} from '../controllers/paymentController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/create-order', protect, createOrder);
router.post('/verify', protect, verifyPayment);
router.get('/', protect, authorize('admin'), getAllPayments);
router.get('/:id', protect, getPaymentById);

export default router;
