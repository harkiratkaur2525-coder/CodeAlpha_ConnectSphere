import express from 'express';
import {
  createMeeting,
  verifyMeeting,
  getMeetingDetails,
  getMeetingHistory,
  getScheduledMeetings,
  updateMeetingStatus,
} from '../controllers/meetingController.js';
import { protect } from '../middlewares/auth.js';

const router = express.Router();

router.route('/')
  .post(protect, createMeeting);

router.post('/join', protect, verifyMeeting);
router.get('/user/history', protect, getMeetingHistory);
router.get('/user/scheduled', protect, getScheduledMeetings);

router.route('/:meetingId')
  .get(protect, getMeetingDetails);

router.put('/:meetingId/status', protect, updateMeetingStatus);

export default router;
