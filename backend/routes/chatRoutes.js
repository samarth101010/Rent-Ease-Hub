import express from 'express';
import {
  getOrCreateChat,
  getUserChats,
  getChatById,
  sendMessage,
  getUnreadCount
} from '../controllers/chatController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.post('/', getOrCreateChat);
router.get('/', getUserChats);
router.get('/unread/count', getUnreadCount);
router.get('/:id', getChatById);
router.post('/:id/messages', sendMessage);

export default router;
