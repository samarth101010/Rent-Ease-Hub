import express from 'express';
import {
  generateReferralCode,
  getReferralStats,
  applyReferralCode,
  getReferralLeaderboard
} from '../controllers/referralController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/leaderboard', getReferralLeaderboard);

router.use(protect);

router.post('/generate', generateReferralCode);
router.get('/stats', getReferralStats);
router.post('/apply', applyReferralCode);

export default router;
