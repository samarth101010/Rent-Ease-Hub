import express from 'express';
import {
  createSavedSearch,
  getSavedSearches,
  updateSavedSearch,
  deleteSavedSearch
} from '../controllers/savedSearchController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.route('/')
  .get(getSavedSearches)
  .post(createSavedSearch);

router.route('/:id')
  .put(updateSavedSearch)
  .delete(deleteSavedSearch);

export default router;
