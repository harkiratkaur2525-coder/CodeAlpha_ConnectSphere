import express from 'express';
import {
  sendMessage,
  fetchMessages,
  markMessagesAsRead,
} from '../controllers/chatController.js';
import { protect } from '../middlewares/auth.js';

const router = express.Router();

router.route('/')
  .post(protect, sendMessage);

router.route('/:id')
  .get(protect, fetchMessages);

router.route('/:chatId/read')
  .put(protect, markMessagesAsRead);

export default router;
