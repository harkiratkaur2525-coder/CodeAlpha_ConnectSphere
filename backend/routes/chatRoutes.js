import express from 'express';
import {
  accessChat,
  fetchChats,
  createGroupChat,
} from '../controllers/chatController.js';
import { protect } from '../middlewares/auth.js';

const router = express.Router();

router.route('/')
  .post(protect, accessChat)
  .get(protect, fetchChats);

router.post('/group', protect, createGroupChat);

export default router;
