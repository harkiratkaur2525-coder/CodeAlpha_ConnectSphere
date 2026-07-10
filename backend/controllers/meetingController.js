import Meeting from '../models/Meeting.js';
import crypto from 'crypto';

// Helper to generate a random room code like abc-defg-hij
const generateRoomId = () => {
  const letters = 'abcdefghijklmnopqrstuvwxyz';
  const part = (length) =>
    Array.from({ length }, () => letters[Math.floor(Math.random() * letters.length)]).join('');
  return `${part(3)}-${part(4)}-${part(3)}`;
};

// @desc    Create a new meeting (instant or scheduled)
// @route   POST /api/meetings
// @access  Private
export const createMeeting = async (req, res) => {
  const { title, password, maxParticipants, scheduledAt } = req.body;

  try {
    const meetingId = generateRoomId();

    const meeting = await Meeting.create({
      title: title || 'New Meeting Space',
      meetingId,
      password: password || '',
      maxParticipants: maxParticipants || 50,
      scheduledAt: scheduledAt || new Date(),
      host: req.user._id,
      status: scheduledAt ? 'scheduled' : 'active',
      startTime: scheduledAt ? null : new Date(),
    });

    res.status(201).json(meeting);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Verify meeting ID and get details
// @route   POST /api/meetings/join
// @access  Private
export const verifyMeeting = async (req, res) => {
  const { meetingId, password } = req.body;

  try {
    const meeting = await Meeting.findOne({ meetingId }).populate('host', 'name email avatar');

    if (!meeting) {
      return res.status(404).json({ message: 'Meeting room not found' });
    }

    if (meeting.status === 'completed') {
      return res.status(400).json({ message: 'This meeting has already ended' });
    }

    // Verify password if set
    if (meeting.password && meeting.password !== password) {
      return res.status(401).json({ message: 'Incorrect meeting password', passwordRequired: true });
    }

    // Add user to participants if not already present
    if (!meeting.participants.includes(req.user._id)) {
      meeting.participants.push(req.user._id);
    }

    // If scheduled and now starting, mark active
    if (meeting.status === 'scheduled') {
      meeting.status = 'active';
      meeting.startTime = new Date();
    }

    await meeting.save();

    res.status(200).json(meeting);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get details of a specific meeting
// @route   GET /api/meetings/:meetingId
// @access  Private
export const getMeetingDetails = async (req, res) => {
  try {
    const meeting = await Meeting.findOne({ meetingId: req.params.meetingId })
      .populate('host', 'name email avatar')
      .populate('participants', 'name email avatar');

    if (!meeting) {
      return res.status(404).json({ message: 'Meeting not found' });
    }

    res.json(meeting);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get user's meeting history
// @route   GET /api/meetings/user/history
// @access  Private
export const getMeetingHistory = async (req, res) => {
  try {
    // Find meetings where user is host or participant, and either active or completed
    const meetings = await Meeting.find({
      $or: [{ host: req.user._id }, { participants: req.user._id }],
      status: { $in: ['active', 'completed'] },
    })
      .populate('host', 'name email avatar')
      .sort({ createdAt: -1 });

    res.json(meetings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get user's scheduled/upcoming meetings
// @route   GET /api/meetings/user/scheduled
// @access  Private
export const getScheduledMeetings = async (req, res) => {
  try {
    const meetings = await Meeting.find({
      $or: [{ host: req.user._id }, { participants: req.user._id }],
      status: 'scheduled',
    })
      .populate('host', 'name email avatar')
      .sort({ scheduledAt: 1 });

    res.json(meetings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update meeting status (e.g. close meeting)
// @route   PUT /api/meetings/:meetingId/status
// @access  Private
export const updateMeetingStatus = async (req, res) => {
  const { status } = req.body;

  try {
    const meeting = await Meeting.findOne({ meetingId: req.params.meetingId });

    if (!meeting) {
      return res.status(404).json({ message: 'Meeting not found' });
    }

    // Only host or admin can close/complete meeting
    if (meeting.host.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to change meeting status' });
    }

    meeting.status = status;
    if (status === 'completed') {
      meeting.endTime = new Date();
    }

    await meeting.save();
    res.json(meeting);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
