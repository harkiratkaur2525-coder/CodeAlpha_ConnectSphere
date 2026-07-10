import express from 'express';
import {
  getAnalytics,
  getAllUsers,
  updateUserByAdmin,
  deleteUser,
  getAllMeetings,
  getAllFiles,
} from '../controllers/adminController.js';
import { protect, admin } from '../middlewares/auth.js';

const router = express.Router();

router.get('/analytics', protect, admin, getAnalytics);
router.get('/users', protect, admin, getAllUsers);
router.put('/users/:id', protect, admin, updateUserByAdmin);
router.delete('/users/:id', protect, admin, deleteUser);
router.get('/meetings', protect, admin, getAllMeetings);
router.get('/files', protect, admin, getAllFiles);

export default router;
