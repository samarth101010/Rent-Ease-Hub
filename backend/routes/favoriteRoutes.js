import express from 'express';
import {
  addFavorite,
  removeFavorite,
  getFavorites,
  checkFavorite
} from '../controllers/favoriteController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', protect, getFavorites);
router.get('/check/:listingId', protect, checkFavorite);
router.post('/:listingId', protect, addFavorite);
router.delete('/:listingId', protect, removeFavorite);

export default router;
