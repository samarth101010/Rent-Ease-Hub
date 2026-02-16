import express from 'express';
import {
  getListings,
  getListingById,
  createListing,
  updateListing,
  deleteListing,
  getMyListings,
  updateListingStatus
} from '../controllers/listingController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/')
  .get(getListings)
  .post(protect, authorize('owner', 'admin'), createListing);

router.get('/my-listings', protect, authorize('owner', 'admin'), getMyListings);

router.route('/:id')
  .get(getListingById)
  .put(protect, authorize('owner', 'admin'), updateListing)
  .delete(protect, authorize('owner', 'admin'), deleteListing);

router.patch('/:id/status', protect, authorize('admin'), updateListingStatus);

export default router;
